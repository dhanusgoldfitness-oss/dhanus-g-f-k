import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { seoAssistantHandler } from "./src/api/ai/seo-assistant";
import { contentGeneratorHandler } from "./src/api/ai/content-generator";
import { aiRecommendationsHandler } from "./src/api/ai/recommendations";
import { aiKeywordSuggestionsHandler } from "./src/api/ai/keyword-suggestions";
import { createOrderHandler } from "./src/api/payments/create-order";
import { fullScanHandler } from "./src/api/seo/full-scan";
import { applyFixHandler } from "./src/api/seo/apply-fix";
import { saveKeysHandler } from "./src/api/settings/save-keys";
import { requireAuth } from "./src/api/middleware/authMiddleware";
import { wixStartHandler, wixCallbackHandler, wixDisconnectHandler } from "./src/api/auth/wix";

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Public Health Check
  app.get("/healthz", (req, res) => {
    res.status(200).send("OK");
  });

  // AI API endpoints
  app.post("/api/ai/seo-assistant", requireAuth, seoAssistantHandler);
  app.post("/api/ai/generate", requireAuth, contentGeneratorHandler);
  app.post("/api/ai/recommendations", requireAuth, aiRecommendationsHandler);
  app.post("/api/ai/keyword-suggestions", requireAuth, aiKeywordSuggestionsHandler);
  app.post("/api/seo/full-scan", requireAuth, fullScanHandler);
  app.post("/api/seo/apply-fix", requireAuth, applyFixHandler);
  app.post("/api/settings/save-keys", requireAuth, saveKeysHandler);
  
  // Wix OAuth routes
  app.get("/api/auth/wix/start", wixStartHandler);
  app.get("/api/auth/wix/callback", wixCallbackHandler);
  app.post("/api/auth/wix/disconnect", requireAuth, wixDisconnectHandler);
  
  app.get("/api/settings/connection-status", requireAuth, async (req: any, res: any) => {
    try {
      const { supabaseAdmin } = await import('./src/lib/supabaseAdmin');
      
      let supabaseStatus = 'OFFLINE';
      try {
        const { data, error } = await supabaseAdmin.from('profiles').select('count').limit(1);
        if (!error) supabaseStatus = 'ACTIVE';
      } catch (err) {
        console.error('Supabase status check failed:', err);
      }

      const { data: connections, error: connErr } = await supabaseAdmin
        .from('api_connections')
        .select('*');

      const statusMap: { [key: string]: string } = {
        openai: 'Not Configured',
        gemini: 'Not Configured',
        whatsapp: 'Not Configured',
        gbp: 'Not Configured',
        gsc: 'Not Configured',
        wix: 'Not Configured'
      };

      let wixDetails: any = null;

      if (!connErr && connections) {
        connections.forEach((conn: any) => {
          const provider = conn.provider_name || conn.provider;
          if (provider && (conn.status === 'active' || conn.status === 'connected')) {
            statusMap[provider] = 'CONNECTED';
            if (provider === 'wix') {
              wixDetails = {
                siteName: conn.credentials?.siteName || 'Wix Gym Site',
                domain: conn.credentials?.domain || 'dhanusgoldfitness.com',
                instanceId: conn.credentials?.instance_id || ''
              };
            }
          }
        });
      }

      if (process.env.OPENAI_API_KEY) statusMap.openai = 'CONNECTED';
      if (process.env.GEMINI_API_KEY) statusMap.gemini = 'CONNECTED';
      if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) statusMap.razorpay = 'CONNECTED';
      if (process.env.GOOGLE_PAGESPEED_API_KEY) statusMap.pagespeed = 'CONNECTED';

      res.json({
        success: true,
        supabase: supabaseStatus,
        openai: statusMap.openai,
        gemini: statusMap.gemini,
        whatsapp: statusMap.whatsapp,
        gbp: statusMap.gbp,
        gsc: statusMap.gsc,
        wix: statusMap.wix,
        wixDetails,
        razorpay: statusMap.razorpay || 'Not Configured',
        pagespeed: statusMap.pagespeed || 'Not Configured'
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // SEO API endpoint
  app.post("/api/seo/pagespeed", async (req, res) => {
    try {
      const { url, strategy } = req.body;
      const data = await import('./src/lib/seo/pageSpeed').then(m => m.analyzePageSpeed(url, strategy));
      res.json(data);
    } catch (error: any) {
      console.error('PageSpeed Error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch PageSpeed data' });
    }
  });

  // Razorpay API endpoints
  app.post("/api/payments/create-order", requireAuth, createOrderHandler);

  app.post("/api/payments/verify", async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    try {
      const crypto = await import('crypto');
      const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || "demo_secret");
      hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
      const generated_signature = hmac.digest('hex');
      
      if (generated_signature === razorpay_signature || process.env.DEMO_MODE === 'true') {
        let verifiedAmount = req.body.amount || 0;
        let verifiedUserId = req.body.userId || null;

        // Securely resolve fields server-side if Razorpay is configured
        if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
          const Razorpay = await import('razorpay').then(m => m.default);
          const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
          });
          const order = await instance.orders.fetch(razorpay_order_id);
          verifiedAmount = Number(order.amount) / 100;
          verifiedUserId = order.notes.userId;
        }

        // Save to Supabase
        const { supabaseAdmin } = await import('./src/lib/supabaseAdmin');
        await supabaseAdmin.from('payments').insert({
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            amount: verifiedAmount,
            status: 'paid',
            paid_at: new Date().toISOString(),
            user_id: verifiedUserId
        });

        res.json({ success: true, message: "Payment verified successfully" });
      } else {
        res.status(400).json({ success: false, message: "Signature verification failed" });
      }
    } catch (error: any) {
      console.error('[Payment Verify Error]', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/payments/webhook", async (req, res) => {
    const signature = req.headers['x-razorpay-signature'] as string;
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
      console.warn("Webhook secret or signature missing. Rejecting webhook.");
      return res.status(400).send('Signature verification failed');
    }

    try {
      const crypto = await import('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(req.body))
        .digest('hex');

      if (signature !== expectedSignature) {
        console.warn("Signature mismatch on payment webhook.");
        return res.status(400).send('Signature mismatch');
      }

      console.log('Webhook verified successfully:', req.body.event);
      const eventData = req.body.payload?.payment?.entity;
      if (eventData && req.body.event === 'payment.captured') {
        const { supabaseAdmin } = await import('./src/lib/supabaseAdmin');
        await supabaseAdmin.from('payments').insert({
            razorpay_order_id: eventData.order_id,
            razorpay_payment_id: eventData.id,
            amount: eventData.amount / 100,
            status: 'paid',
            paid_at: new Date().toISOString(),
            user_id: eventData.notes?.userId || null
        });
      }

      res.status(200).send('OK');
    } catch (err: any) {
      console.error("Webhook processing error:", err);
      res.status(500).send(err.message);
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
