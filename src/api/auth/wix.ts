import { Request, Response } from 'express';
import { supabaseAdmin } from '../../lib/supabaseAdmin';

export async function wixStartHandler(req: Request, res: Response) {
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).send("Missing userId parameter for OAuth state tracking");
  }

  const clientId = process.env.WIX_CLIENT_ID || '';
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/wix/callback`;
  
  // Redirect user to Wix installer consent page
  const wixAuthUrl = `https://www.wix.com/installer/install?appId=${clientId}&redirectUrl=${encodeURIComponent(redirectUri)}&state=${userId}`;
  res.redirect(wixAuthUrl);
}

export async function wixCallbackHandler(req: Request, res: Response) {
  const { code, state: userId, instanceId } = req.query;

  if (!code || !userId) {
    return res.status(400).send("Invalid callback params. code and state are required.");
  }

  const clientId = process.env.WIX_CLIENT_ID || '';
  const clientSecret = process.env.WIX_CLIENT_SECRET || '';

  try {
    // Exchange temporary code for access/refresh tokens
    const tokenRes = await fetch("https://www.wix.com/oauth/access", {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code: code
      })
    });

    const tokens = (await tokenRes.json()) as any;
    if (tokens.error) {
      throw new Error(tokens.error_description || tokens.error);
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('agency_id')
      .eq('id', userId)
      .maybeSingle();

    if (!profile?.agency_id) {
      throw new Error("Profile not associated with an agency.");
    }

    // Check if configuration already exists
    const { data: existing } = await supabaseAdmin
      .from('api_connections')
      .select('id')
      .eq('agency_id', profile.agency_id)
      .eq('provider_name', 'wix')
      .maybeSingle();

    const payload = {
      agency_id: profile.agency_id,
      provider_name: 'wix',
      credentials: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        instance_id: instanceId,
        expires_at: Date.now() + (tokens.expires_in * 1000)
      },
      status: 'active'
    };

    if (existing) {
      await supabaseAdmin
        .from('api_connections')
        .update(payload)
        .eq('id', existing.id);
    } else {
      await supabaseAdmin
        .from('api_connections')
        .insert(payload);
    }

    const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.redirect(`${appUrl}/settings?wix=connected`);
  } catch (err: any) {
    console.error("Wix OAuth exchange error:", err);
    res.status(500).send(`Wix OAuth connection failed: ${err.message}`);
  }
}

export async function wixDisconnectHandler(req: any, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('agency_id')
      .eq('id', userId)
      .maybeSingle();

    if (!profile?.agency_id) {
      return res.status(400).json({ error: "Agency profile not found" });
    }

    const { error } = await supabaseAdmin
      .from('api_connections')
      .delete()
      .eq('agency_id', profile.agency_id)
      .eq('provider_name', 'wix');

    if (error) throw error;
    res.json({ success: true, message: "Wix connected service removed." });
  } catch (err: any) {
    res.status(500).json({ error: `Disconnect failed: ${err.message}` });
  }
}
