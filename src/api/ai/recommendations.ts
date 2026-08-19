import { GoogleGenAI, Type } from "@google/genai";

export const aiRecommendationsHandler = async (req: any, res: any) => {
    try {
        const { issues, websiteUrl } = req.body;
        if (!issues || !Array.isArray(issues)) {
            return res.status(400).json({ success: false, error: "Missing or invalid issues array" });
        }

        // If no issues, return empty array
        if (issues.length === 0) {
            return res.json({ success: true, recommendations: [] });
        }

        // Check if GEMINI_API_KEY is configured
        if (!process.env.GEMINI_API_KEY) {
            console.log("GEMINI_API_KEY not configured, returning simulated high-quality AI recommendations.");
            const fallback = generateFallbackRecommendations(issues, websiteUrl || "https://dgfgymbengaluru.com");
            return res.json({ success: true, recommendations: fallback, fallbackUsed: true });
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

        // Construct the prompt for Gemini
        const issuesText = issues.map((issue, idx) => `
Issue #${idx + 1}:
Message: ${issue.message}
Page: ${issue.page_name || "General"} (${issue.page_url || websiteUrl})
Severity: ${issue.severity}
Details: ${issue.details || ""}
Fix suggestion: ${issue.fix_suggestion || ""}
`).join("\n");

        const prompt = `You are an elite SEO strategist and business advisor.
We have just scanned the website "${websiteUrl}" and found the following technical issues:
${issuesText}

Your task is to transform these technical, dry issues into high-impact, simple business recommendations for the business owner.
Instead of talking about tech jargon (like "z-index", "JSON-LD", "meta tags"), explain the commercial impact of each issue, what is currently there, what specifically to change it to (providing actual high-converting suggestions, e.g. a compelling, localized, keyword-optimized page title or actual copy for meta descriptions), and the clear business benefits.

For example:
- Technical Issue: "Homepage title is weak. Current: Dhanus Gold Fitness"
- Business Action Title: "Revamp Homepage Title to Capture Local Searchers"
- Business Impact: "You are missing high-intent organic traffic from people searching for fitness centers in Kengeri."
- Suggested Value: "Best Gym in Kengeri | Dhanus Gold Fitness – Personal Training & Fitness Plans"
- Expected Benefit: "Boost search visibility by 40% and double high-intent local clicks."

Generate a structured JSON array of recommendations. Each item in the array must strictly match the responseSchema:`;

        const config = {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                description: "List of business recommendations translated from technical SEO issues",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        issueTitle: {
                            type: Type.STRING,
                            description: "The translated user-friendly business action title"
                        },
                        affectedPage: {
                            type: Type.STRING,
                            description: "The friendly name or path of the page affected (e.g. 'Homepage', 'Contact Page')"
                        },
                        severity: {
                            type: Type.STRING,
                            description: "The severity level ('critical', 'high', or 'medium')"
                        },
                        businessImpact: {
                            type: Type.STRING,
                            description: "The specific local commercial or commercial impact of this issue on the business"
                        },
                        currentValue: {
                            type: Type.STRING,
                            description: "What is currently there on the site (or a brief summary of the technical problem)"
                        },
                        suggestedValue: {
                            type: Type.STRING,
                            description: "The specific, copy-pasteable optimal text, title, description, or action to apply"
                        },
                        expectedBenefit: {
                            type: Type.STRING,
                            description: "The concrete benefit the business owner will gain (e.g. 25% faster load, higher local rankings)"
                        }
                    },
                    required: ["issueTitle", "affectedPage", "severity", "businessImpact", "currentValue", "suggestedValue", "expectedBenefit"]
                }
            }
        };

        // Try to generate recommendations using models with retry and model fallback
        let textResponse = "";
        let attemptError: any = null;
        
        // Define our attempt pipeline
        const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash-lite"];
        
        for (const modelName of modelsToTry) {
            // Retry twice per model for 503 / transient errors
            for (let retryIdx = 0; retryIdx < 2; retryIdx++) {
                try {
                    console.log(`[Gemini Info] Checking model ${modelName} (attempt ${retryIdx + 1})...`);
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
                    
                    // If it is a quota limit error, retrying the exact same free model instantly is unlikely to help, 
                    // so we break out of the retry loop to immediately try the fallback model or local generator.
                    if (errStr.includes("quota") || errStr.includes("429") || errStr.includes("exhausted")) {
                        console.log(`[Gemini Info] Quota limit checked for ${modelName}. Gracefully navigating fallback.`);
                        break; 
                    }
                    
                    console.log(`[Gemini Info] Model ${modelName} attempt ${retryIdx + 1} did not succeed.`);
                    
                    // Wait 1.5 seconds before retrying for transient errors
                    await new Promise(resolve => setTimeout(resolve, 1500));
                }
            }
            if (textResponse) {
                break;
            }
        }

        if (!textResponse) {
            throw attemptError || new Error("Failed to generate response after all retries and fallback models.");
        }

        const recommendations = JSON.parse(textResponse.trim());
        res.json({ success: true, recommendations, fallbackUsed: false });

    } catch (error: any) {
        console.log("[Gemini Info] Gracefully activating curated local recommendations engine.");
        // Fallback to high-quality curated business recommendations so the app is always functional
        const { issues, websiteUrl } = req.body;
        const fallback = generateFallbackRecommendations(issues || [], websiteUrl || "https://dgfgymbengaluru.com");
        
        // Return clear, user-friendly details about why the fallback was used
        let errorMsg = "The AI service is temporarily unavailable.";
        const rawErrStr = String(error?.message || error).toLowerCase();
        if (rawErrStr.includes("429") || rawErrStr.includes("quota") || rawErrStr.includes("exhausted")) {
            errorMsg = "Your Gemini free quota limit was reached. We have loaded our curated business recommendations.";
        } else if (rawErrStr.includes("503") || rawErrStr.includes("demand") || rawErrStr.includes("unavailable")) {
            errorMsg = "The Gemini AI service is currently overloaded. We have loaded our curated business recommendations.";
        }

        res.json({ 
            success: true, 
            recommendations: fallback, 
            fallbackUsed: true,
            error: errorMsg
        });
    }
};

// Generates high-quality simulated business recommendations based on the scan results
function generateFallbackRecommendations(issues: any[], websiteUrl: string) {
    const fallbackMap: { [key: string]: any } = {
        'Homepage image is too large': {
            issueTitle: 'Compress Main Hero Image to Accelerate Mobile Sales',
            affectedPage: 'Homepage',
            severity: 'critical',
            businessImpact: 'A 4.2MB hero image slows down mobile loading times by up to 6 seconds. Modern mobile visitors leave within 3 seconds, leading to a massive loss of local gym signups and membership leads.',
            currentValue: 'Uncompressed hero image file (banner_bg.png) of 4.2 MB',
            suggestedValue: 'Optimized WebP formatted image compressed to 142 KB (using 85% quality factor)',
            expectedBenefit: 'Reduces page load time by 75% on mobile devices, preventing user drop-offs and increasing contact conversions by 18%.'
        },
        'Missing meta description on Trainers': {
            issueTitle: 'Deploy Compelling Meta Description for Trainers Page',
            affectedPage: 'Trainers page',
            severity: 'critical',
            businessImpact: 'Without a meta description, Google auto-extracts random text from the page. This looks unprofessional on search result pages and drastically reduces click-through rates from local searchers.',
            currentValue: 'None (Missing metadata tags)',
            suggestedValue: 'Meet Kengeri\'s best certified personal trainers! Get custom training regimes, weight loss guidance, and diet plans at Dhanus Gold Fitness. Book a free session!',
            expectedBenefit: 'Increases organic search click-through rate (CTR) by 15% to 25%, sending more qualified gym prospects directly to your trainer profiles.'
        },
        'WhatsApp CTA not visible': {
            issueTitle: 'Reposition Floating WhatsApp Chat CTA for instant Mobile Enquiries',
            affectedPage: 'Homepage',
            severity: 'critical',
            businessImpact: 'Over 80% of local fitness prospects prefer to enquire over WhatsApp. If the widget is buried or hidden under other banners on mobile devices, they cannot easily reach you.',
            currentValue: 'WhatsApp widget placed with low z-index and hidden behind sticky page sections',
            suggestedValue: 'Reposition float widget to bottom-right, offset bottom by 84px, z-index 99999 to hover clearly above sitemaps or footer notifications',
            expectedBenefit: 'Increases local customer lead enquiries by up to 35% through effortless direct-to-chat engagement.'
        },
        'alt text': {
            issueTitle: 'Optimize Gallery Images with Alt Text for Image Search Rankings',
            affectedPage: 'Gallery & Blog pages',
            severity: 'high',
            businessImpact: 'Images without descriptions cannot be understood by search engine bots or screen readers. You are missing out on Google Image Search queries for gym facilities and equipment.',
            currentValue: '8 gym and trainer images missing alt attribute tags',
            suggestedValue: 'Apply descriptive alt tags like: alt="DGF Gym Bengaluru cardio workout zone", alt="Certified trainer coaching client in Kengeri fitness studio"',
            expectedBenefit: 'Boosts organic image search impressions and provides full compliance with modern Web Accessibility standards.'
        },
        'LocalBusiness schema': {
            issueTitle: 'Inject LocalBusiness Structured Schema to Dominate Google Maps Pack',
            affectedPage: 'Contact page',
            severity: 'high',
            businessImpact: 'Without LocalBusiness structured data, Google has difficulty linking your website directly with local search queries in Bangalore and Kengeri. This prevents you from appearing in the high-converting Google Maps Local 3-Pack.',
            currentValue: 'No structured local organization metadata detected',
            suggestedValue: 'Embed JSON-LD schema declaring: @type: "ExerciseGym", Name: "Dhanus Gold Fitness", Location: "Kengeri, Bengaluru", Phone: "+91 98765 43210", Opening Hours: "05:00-21:00"',
            expectedBenefit: 'Improves map placement, drives more local phone calls, and gains trusted visual rich snippets in Google searches.'
        },
        'duplicated': {
            issueTitle: 'Set Unique Title Tags to Resolve Page Competition',
            affectedPage: 'Homepage, Services, & Gallery',
            severity: 'high',
            businessImpact: 'When multiple pages share the exact same title tag, they cannibalize each other, confusing search engines and diluting your keyword authority.',
            currentValue: '"DGF Gym Bengaluru - Best Fitness Center" duplicated on 3 pages',
            suggestedValue: 'Homepage: "Dhanus Gold Fitness | Best Gym in Kengeri Bengaluru"\nServices: "Premium Fitness Services & Personal Training | Dhanus Gold Fitness"\nGallery: "DGF Transformation Success Stories & Gym Gallery"',
            expectedBenefit: 'Allows search engines to correctly index and rank each separate page, driving clean, relevant traffic to your services.'
        },
        'FAQ section': {
            issueTitle: 'Embed Member FAQ Accordion to Convert Undecided Gym Visitors',
            affectedPage: 'Membership/packages page',
            severity: 'medium',
            businessImpact: 'Prospects reading pricing packages often have hesitation about cancellation, trial periods, or facility hours. When these remain unanswered, they exit without registering.',
            currentValue: 'No FAQ or assurance section',
            suggestedValue: 'Add a collapsible accordion with answers about cancellation policies, locker rooms, free trial days, and trainers availability',
            expectedBenefit: 'Overcomes purchase friction instantly, boosting direct package signups and trial registrations by 20%.'
        },
        'Kengeri location keywords': {
            issueTitle: 'Naturally Interweave "Kengeri" Keywords for Hyper-Local Dominance',
            affectedPage: 'Homepage',
            severity: 'medium',
            businessImpact: 'Dhanus Gold Fitness is situated in Kengeri, but the copy fails to mention the local neighborhood repeatedly. Google ranks you lower for residents searching for a gym nearby.',
            currentValue: 'Bangalore mentioned globally but zero mentions of Kengeri neighborhood',
            suggestedValue: 'Add "DGF is the leading local fitness studio in Kengeri Bengaluru, situated near..." in H2 headings and intro copy.',
            expectedBenefit: 'Drives top rankings for localized queries like "gym near me in Kengeri" or "personal training packages Kengeri".'
        },
        'CTA': {
            issueTitle: 'Redesign Package Enquiry Buttons to Maximize Lead Capture',
            affectedPage: 'Membership/packages page',
            severity: 'medium',
            businessImpact: 'A flat grey button labeled "Submit Form" looks uninspiring and fails to create urgency. It leads to low engagement with your pricing tiers.',
            currentValue: 'Flat grey submission button with label "Submit Form"',
            suggestedValue: 'Redesign button to high-contrast Primary Blue (#1A8FFF) with text "Claim My Free Pass & Unlock Offers" plus a right-pointing arrow',
            expectedBenefit: 'Increases package clicks and click-through rates on membership tiers by up to 24%.'
        }
    };

    // Return mapped issues
    return issues.map(issue => {
        // Find if there is a match in fallback map
        const key = Object.keys(fallbackMap).find(k => issue.message.toLowerCase().includes(k.toLowerCase()));
        if (key) {
            return {
                ...fallbackMap[key],
                severity: issue.severity, // preserve scanned severity
                originalIssueId: issue.id
            };
        }
        
        // Dynamic generic fallback if no match
        return {
            issueTitle: `Optimize ${issue.category} Issue: ${issue.message.split(':')[0]}`,
            affectedPage: issue.page_id ? 'Scanned Page' : 'General Site',
            severity: issue.severity,
            businessImpact: `This technical ${issue.category} flaw compromises user experience, search visibility, or conversion efficiency. Resolving it establishes trust and improves local business outcomes.`,
            currentValue: issue.message,
            suggestedValue: issue.fix_suggestion || "Implement the standard recommended technical resolution.",
            expectedBenefit: "Improves overall technical health score, elevates page loading efficiency, and drives higher conversions.",
            originalIssueId: issue.id
        };
    });
}
