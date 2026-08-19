import { generateSEOText } from "../lib/aiProvider";

export const seoAssistantHandler = async (req: any, res: any) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ success: false, error: "Missing message" });
        
        const response = await generateSEOText(`You are an SEO expert. Answer this: ${message}`);
        res.json({ success: true, data: { reply: response } });
    } catch (error) {
        res.status(500).json({ success: false, error: "AI assistant is unavailable. Please retry." });
    }
};
