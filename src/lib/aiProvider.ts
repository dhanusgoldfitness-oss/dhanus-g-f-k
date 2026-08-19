import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";

const provider = process.env.AI_PROVIDER || 'gemini';

let ai: GoogleGenAI | null = null;
let openaiClient: OpenAI | null = null;

if (provider === 'gemini') {
    if (process.env.GEMINI_API_KEY) {
        ai = new GoogleGenAI({ 
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              }
            }
        });
    }
} else if (provider === 'openai') {
    if (process.env.OPENAI_API_KEY) {
        openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
}

export async function generateContent(prompt: string): Promise<string> {
    if (provider === 'gemini') {
        if (!ai) throw new Error("AI service not configured (Gemini).");
        const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt,
        });
        return response.text || "";
    } else {
        if (!openaiClient) throw new Error("AI service not configured (OpenAI).");
        const response = await openaiClient.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
        });
        return response.choices[0].message.content || "";
    }
}
