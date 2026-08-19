import { GoogleGenAI, Type } from "@google/genai";

export const aiKeywordSuggestionsHandler = async (req: any, res: any) => {
    try {
        const { location, services } = req.body;
        
        const loc = location || "Kengeri, Bangalore";
        const servicesList = Array.isArray(services) ? services : (services ? [services] : ["Gym Membership", "Personal Training", "Strength Training", "Zumba Classes", "Yoga Sessions"]);

        // Check if GEMINI_API_KEY is configured
        if (!process.env.GEMINI_API_KEY) {
            console.log("GEMINI_API_KEY not configured, returning local optimized keyword suggestions.");
            const fallback = generateFallbackKeywords(loc, servicesList);
            return res.json({ success: true, keywords: fallback, fallbackUsed: true });
        }

        // Initialize Gemini with named parameters and user agent
        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: {
                headers: {
                    'User-Agent': 'aistudio-build',
                }
            }
        });

        const prompt = `You are an elite local SEO keyword strategist.
We want to generate highly specific, commercial-intent long-tail keywords for a gym located in "${loc}".
The gym offers these core services: ${servicesList.join(", ")}.

Your task is to recommend 6 to 8 highly strategic, localized long-tail keywords that people actually type into Google when looking for these services in or around "${loc}".
Each suggested keyword must be highly specific, actionable, and include details on estimated monthly search volume, search difficulty (0 to 100), primary search intent (e.g. "Transactional", "Commercial", "Informational", "Local"), and a clear strategic advice/reason explaining how the gym can target this keyword on their website.

Generate a structured JSON array of keyword suggestions. Each item in the array must strictly match the responseSchema:`;

        const config = {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                description: "List of recommended long-tail keywords based on location and services",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        keyword: {
                            type: Type.STRING,
                            description: "The recommended long-tail keyword (must include localized city/neighborhood names naturally)"
                        },
                        searchVolume: {
                            type: Type.INTEGER,
                            description: "Estimated local monthly search volume (realistic number based on search query size, e.g. 120, 480, etc.)"
                        },
                        difficulty: {
                            type: Type.INTEGER,
                            description: "Estimated organic difficulty score from 0 to 100 (where lower is easier)"
                        },
                        intent: {
                            type: Type.STRING,
                            description: "Primary search intent: Transactional, Commercial, Informational, or Local"
                        },
                        reason: {
                            type: Type.STRING,
                            description: "Short tip explaining how to target this (e.g. 'Create a dedicated page for beginners strength training with pricing.')"
                        }
                    },
                    required: ["keyword", "searchVolume", "difficulty", "intent", "reason"]
                }
            }
        };

        let textResponse = "";
        let attemptError: any = null;
        
        // Define our attempt pipeline
        const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash-lite"];
        
        for (const modelName of modelsToTry) {
            for (let retryIdx = 0; retryIdx < 2; retryIdx++) {
                try {
                    console.log(`[Gemini Info] Generating keywords with ${modelName} (attempt ${retryIdx + 1})...`);
                    const response = await ai.models.generateContent({
                        model: modelName,
                        contents: prompt,
                        config
                    });
                    if (response.text) {
                        textResponse = response.text;
                        break;
                    }
                } catch (err: any) {
                    attemptError = err;
                    const errStr = String(err.message || err);
                    if (errStr.includes("quota") || errStr.includes("429") || errStr.includes("exhausted")) {
                        console.log(`[Gemini Info] Quota checked for ${modelName}. Trying fallback.`);
                        break; 
                    }
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }
            if (textResponse) {
                break;
            }
        }

        if (!textResponse) {
            throw attemptError || new Error("Failed to generate keywords via Gemini API.");
        }

        const keywords = JSON.parse(textResponse.trim());
        res.json({ success: true, keywords, fallbackUsed: false });

    } catch (error: any) {
        console.log("[Gemini Info] Activating curated local keyword generator fallback.", error?.message);
        const { location, services } = req.body;
        const loc = location || "Kengeri, Bangalore";
        const servicesList = Array.isArray(services) ? services : (services ? [services] : ["Gym Membership", "Personal Training", "Strength Training"]);
        
        const fallback = generateFallbackKeywords(loc, servicesList);
        res.json({ 
            success: true, 
            keywords: fallback, 
            fallbackUsed: true,
            error: "Loaded curated suggestions due to high load or API key configuration."
        });
    }
};

// Generates extremely realistic, customized local keywords based on city/services
function generateFallbackKeywords(location: string, services: string[]) {
    const primaryCity = location.split(",")[0].trim();
    
    // Base templates for keywords
    const templates = [
        {
            keyword: `best gym with personal trainers in [city]`,
            volumeRange: [150, 450],
            diffRange: [18, 30],
            intent: "Transactional",
            reason: "Target with a 'Certified Personal Training' service landing page. Include trainer bios and member testimonials to convert high-intent leads."
        },
        {
            keyword: `affordable monthly gym membership fee in [city]`,
            volumeRange: [200, 600],
            diffRange: [15, 25],
            intent: "Commercial",
            reason: "Create a transparent pricing table page. Offer a 1-day free pass with a visible WhatsApp button for instant pricing inquiries."
        },
        {
            keyword: `strength and conditioning workouts in [city]`,
            volumeRange: [90, 250],
            diffRange: [10, 20],
            intent: "Commercial",
            reason: "Publish a blog post or page showcasing your barbell equipment, free weight zone, and functional rigs. Use local landmarks as context."
        },
        {
            keyword: `cardio weight loss exercises classes near [city]`,
            volumeRange: [120, 380],
            diffRange: [12, 22],
            intent: "Informational",
            reason: "Write an optimized FAQ page explaining your fat-burning workouts, cardio schedules, and expected timeline for weight loss results."
        },
        {
            keyword: `zumba yoga classes for beginners near [city]`,
            volumeRange: [110, 310],
            diffRange: [8, 18],
            intent: "Local",
            reason: "Publish separate class schedule landing pages for Zumba & Yoga with batch details, targeted specifically at beginner residents."
        },
        {
            keyword: `ladies friendly fitness center in [city] with female trainer`,
            volumeRange: [80, 210],
            diffRange: [5, 15],
            intent: "Transactional",
            reason: "Highlight ladies-only hours or female-led personal coaching slots. This is an extremely high-converting, low-competition query."
        }
    ];

    // Map through templates and substitute [city] with primaryCity, customizing slightly based on services
    return templates.map((t, idx) => {
        let kw = t.keyword.replace(/\[city\]/g, primaryCity);
        // Randomize values inside specific ranges
        const volume = Math.floor(Math.random() * (t.volumeRange[1] - t.volumeRange[0])) + t.volumeRange[0];
        const difficulty = Math.floor(Math.random() * (t.diffRange[1] - t.diffRange[0])) + t.diffRange[0];
        
        // Let's customize the keyword slightly based on actual services provided
        if (idx === 0 && services.length > 0) {
            kw = `best gym for ${services[0].toLowerCase()} in ${primaryCity}`;
        } else if (idx === 2 && services.length > 1) {
            kw = `${services[1].toLowerCase()} training center in ${primaryCity}`;
        } else if (idx === 4 && services.length > 2) {
            kw = `professional ${services[2].toLowerCase()} classes near ${primaryCity}`;
        }

        return {
            keyword: kw,
            searchVolume: volume,
            difficulty: difficulty,
            intent: t.intent,
            reason: t.reason
        };
    });
}
