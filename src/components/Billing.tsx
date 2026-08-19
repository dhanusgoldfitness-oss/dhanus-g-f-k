import React, { useState, useEffect } from 'react';
import { Card, CardTitle } from './ui';
import { DollarSign, Users, CreditCard, RefreshCw, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useToast } from '../context/ToastContext';

interface InvoiceRecord {
  id: string;
  client: string;
  plan: string;
  amount: string;
  status: 'Paid' | 'Pending' | 'Failed';
  date: string;
}

const DEFAULT_INVOICES: InvoiceRecord[] = [
  { id: '1', client: 'Acme Corp', plan: 'Agency', amount: '₹5,999', status: 'Paid', date: '2026-08-01' },
  { id: '2', client: 'Globex Inc', plan: 'Starter', amount: '₹999', status: 'Pending', date: '2026-08-15' },
];

export default function Billing() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);

  const plans = [
    { name: 'Starter', price: '₹999', priceNumeric: 999, features: ['1 Website', '1 Audit/mo', 'Basic Reports'] },
    { name: 'Professional', price: '₹2,999', priceNumeric: 2999, features: ['10 Websites', 'Unlimited Audits', 'AI Optimization'] },
    { name: 'Agency', price: '₹5,999', priceNumeric: 5999, features: ['Unlimited Websites', 'White Label', 'Client CRM'] },
  ];

  useEffect(() => {
    // Load invoices from localStorage
    const saved = localStorage.getItem('dgf_invoices');
    if (saved) {
      setInvoices(JSON.parse(saved));
    } else {
      localStorage.setItem('dgf_invoices', JSON.stringify(DEFAULT_INVOICES));
      setInvoices(DEFAULT_INVOICES);
    }
  }, []);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckout = async (planName: string, price: number) => {
    setLoading(true);
    try {
      const resLoad = await loadRazorpayScript();
      if (!resLoad) {
        toast("Failed to load Razorpay SDK. Check your internet connection.", "error");
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast("Please log in to upgrade subscription.", "error");
        setLoading(false);
        return;
      }

      const response = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ amount: price, planName })
      });

      const orderData = await response.json();
      if (!orderData.success) {
        throw new Error(orderData.error || "Failed to initialize order.");
      }

      const options = {
        key: orderData.data.razorpayKeyId,
        amount: orderData.data.amount * 100,
        currency: orderData.data.currency,
        name: "DGF AI SEO",
        description: `Upgrade to ${planName} Plan`,
        order_id: orderData.data.orderId,
        prefill: {
          name: session.user.user_metadata?.full_name || "",
          email: session.user.email || ""
        },
        handler: async (paymentResult: any) => {
          try {
            const verifyResponse = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`
              },
              body: JSON.stringify({
                razorpay_order_id: paymentResult.razorpay_order_id,
                razorpay_payment_id: paymentResult.razorpay_payment_id,
                razorpay_signature: paymentResult.razorpay_signature,
                amount: price,
                userId: session.user.id
              })
            });

            const verification = await verifyResponse.json();
            if (verification.success) {
              toast(`Subscription upgraded to ${planName} successfully!`, "success");
              
              // Insert into local invoices log
              const newInvoice: InvoiceRecord = {
                id: Date.now().toString(),
                client: session.user.email || "User",
                plan: planName,
                amount: `₹${price.toLocaleString()}`,
                status: 'Paid',
                date: new Date().toISOString().substring(0, 10)
              };

              const updatedInvoices = [newInvoice, ...invoices];
              localStorage.setItem('dgf_invoices', JSON.stringify(updatedInvoices));
              setInvoices(updatedInvoices);

            } else {
              toast("Payment verification failed. Check credentials.", "error");
            }
          } catch (err: any) {
            toast(`Verification failed: ${err.message}`, "error");
          }
        },
        theme: {
          color: "#1A8FFF"
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast(`Checkout error: ${err.message || err}`, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: DollarSign, title: 'Monthly Revenue', value: '₹4.5L' },
          { icon: Users, title: 'Active Subscribers', value: '124' },
          { icon: CreditCard, title: 'Outstanding', value: '₹25,000' },
          { icon: RefreshCw, title: 'Expiring Soon', value: '12' },
        ].map((item, i) => (
          <Card key={i} className="p-6 rounded-[28px] border-none shadow-sm flex flex-col items-center justify-center gap-2">
            <item.icon className="text-primary-blue" size={24} />
            <h3 className="text-[10px] font-semibold text-text-sub text-center">{item.title}</h3>
            <p className="text-lg font-bold text-text-main">{item.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map(plan => (
           <Card key={plan.name} className="p-8 rounded-[28px] border-none shadow-sm flex flex-col gap-4">
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="text-3xl font-bold text-primary-blue">{plan.price}<span className="text-sm font-normal text-text-sub">/mo</span></p>
              <ul className="space-y-2 text-sm text-text-sub flex-1">
                {plan.features.map(f => <li key={f} className="flex items-center gap-2">✓ {f}</li>)}
              </ul>
              <button 
                onClick={() => handleCheckout(plan.name, plan.priceNumeric)}
                disabled={loading}
                className="w-full bg-soft-gray p-4 rounded-2xl font-bold hover:bg-primary-blue hover:text-white transition flex justify-center items-center gap-2"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : 'Select Plan'}
              </button>
           </Card>
        ))}
      </div>

      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <CardTitle className="text-xl font-bold mb-6">Subscription & Invoices History</CardTitle>
        <table className="w-full text-sm">
            <thead>
                <tr className="text-text-sub border-b border-soft-gray">
                    <th className="text-left pb-4">Client/User</th>
                    <th className="text-left pb-4">Plan</th>
                    <th className="text-left pb-4">Amount</th>
                    <th className="text-left pb-4">Date</th>
                    <th className="text-left pb-4">Status</th>
                </tr>
            </thead>
            <tbody>
                {invoices.map((row) => (
                    <tr key={row.id} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/10 transition">
                        <td className="py-4 font-semibold">{row.client}</td>
                        <td className="py-4">{row.plan}</td>
                        <td className="py-4 font-mono text-xs">{row.amount}</td>
                        <td className="py-4 font-mono text-xs text-text-sub">{row.date}</td>
                        <td className="py-4">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${row.status === 'Paid' ? 'text-success-green bg-emerald-500/10' : 'text-accent-orange bg-amber-500/10'}`}>
                            {row.status}
                          </span>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </Card>
    </div>
  );
}
