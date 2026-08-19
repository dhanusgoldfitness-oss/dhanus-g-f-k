import { generateSEOText } from "../lib/aiProvider";

export const contentGeneratorHandler = async (req: any, res: any) => {
    try {
        const { prompt } = req.body;
        if (!prompt) return res.status(400).json({ success: false, error: "Missing prompt" });
        
        const response = await generateSEOText(prompt);
        res.json({ success: true, text: response });
    } catch (error) {
        res.status(500).json({ success: false, error: "Content generation is unavailable. Please retry." });
    }
};
