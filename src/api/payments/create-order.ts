import Razorpay from "razorpay";

export const createOrderHandler = async (req: any, res: any) => {
    try {
        const { amount, planName } = req.body;

        if (!amount) {
            return res.status(400).json({ success: false, error: "Payment amount is required." });
        }

        const keyId = process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;

        if ((!keyId || !keySecret) && process.env.DEMO_MODE !== 'true') {
            return res.status(500).json({ 
                success: false, 
                error: "Razorpay payment integration is not configured in this production environment. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET." 
            });
        }

        if (!keyId || !keySecret) {
            return res.json({
                success: true,
                data: {
                    orderId: "order_demo_" + Math.random().toString(36).substring(2, 11),
                    amount: amount,
                    currency: "INR",
                    razorpayKeyId: "rzp_test_demoKey"
                },
                message: "Demo checkout order initialized."
            });
        }

        const instance = new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
        });

        const options = {
            amount: Math.round(amount * 100), 
            currency: "INR",
            receipt: `receipt_order_${Date.now()}`,
            notes: {
                plan: planName || "Subscription Upgrade",
                userId: req.user?.id || ""
            }
        };

        const order = await instance.orders.create(options);

        try {
            const { supabaseAdmin } = await import('../../lib/supabaseAdmin');
            await supabaseAdmin.from('payment_orders').insert({
                razorpay_order_id: order.id,
                amount: amount,
                currency: "INR",
                status: 'created'
            });
        } catch (dbErr) {
            console.error('[Razorpay Order Save Error]', dbErr);
        }

        res.json({
            success: true,
            data: {
                orderId: order.id,
                amount: amount,
                currency: "INR",
                razorpayKeyId: keyId
            },
            message: "Payment order generated."
        });
    } catch (error: any) {
        console.error('[Razorpay Order Error]', error);
        res.status(500).json({ success: false, error: error.message || "Could not create payment order." });
    }
};
