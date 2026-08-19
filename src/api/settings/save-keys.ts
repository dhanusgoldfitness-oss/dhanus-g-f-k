import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';

export async function saveKeysHandler(req: Request, res: Response) {
  const { openaiKey, geminiKey, whatsappKey, gbpKey } = req.body;

  try {
    const updates = [];
    
    if (openaiKey) {
      updates.push({ provider_name: 'openai', config: { apiKey: openaiKey }, status: 'active' });
    }
    if (geminiKey) {
      updates.push({ provider_name: 'gemini', config: { apiKey: geminiKey }, status: 'active' });
    }
    if (whatsappKey) {
      updates.push({ provider_name: 'whatsapp', config: { apiKey: whatsappKey }, status: 'active' });
    }
    if (gbpKey) {
      updates.push({ provider_name: 'gbp', config: { apiKey: gbpKey }, status: 'active' });
    }

    if (updates.length > 0) {
      // For global settings, we might use a specific project_id or a global null project_id
      // For this app, let's assume global keys have project_id = null or a special constant
      for (const update of updates) {
        const { error } = await supabase
          .from('api_connections')
          .upsert({
            ...update,
            project_id: null // Global connection
          }, { onConflict: 'provider_name, project_id' });
          
        if (error) throw error;
      }
    }

    return res.json({ success: true, message: 'API keys saved securely in database.' });
  } catch (error: any) {
    console.error('[SaveKeys] Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Failed to save keys' });
  }
}
