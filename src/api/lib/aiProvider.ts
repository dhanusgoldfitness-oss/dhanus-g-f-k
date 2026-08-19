import { GoogleGenAI } from "@google/genai";

export const generateSEOText = async (prompt: string) => {
    if (!process.env.GEMINI_API_KEY) {
        console.warn("GEMINI_API_KEY is not set.");
        return "AI service is not configured. Please add your Gemini API key in Settings.";
    }

    try {
        const ai = new GoogleGenAI({ 
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: {
                headers: {
                    'User-Agent': 'aistudio-build',
                }
            }
        });

        const response = await ai.models.generateContent({
             model: "gemini-2.5-flash",
             contents: prompt,
        });

        return response.text || "I'm sorry, I couldn't generate a response for that. Please try rephrasing your request.";
    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return "The AI service is currently overloaded or unavailable. Please try again in a moment.";
    }
};
