import PublicLayout from './PublicLayout';
import { Card } from '../ui';

const plans = [
    { name: 'Free Audit', price: '₹0', features: ['1 website audit', 'Basic SEO score', 'Demo report'] },
    { name: 'Starter', price: '₹999/mo', features: ['1 website', '10 audits/mo', 'Basic AI suggestions'] },
    { name: 'Professional', price: '₹2999/mo', features: ['10 websites', 'Unlimited audits', 'AI assistant'] },
];

export default function PricingPage() {
    return (
        <PublicLayout>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map(plan => (
                    <Card key={plan.name} className="p-8 rounded-[32px] shadow-sm space-y-6">
                        <h2 className="text-2xl font-bold">{plan.name}</h2>
                        <p className="text-4xl font-bold">{plan.price}</p>
                        <ul className="space-y-2 text-subtext">
                            {plan.features.map(f => <li key={f}>✓ {f}</li>)}
                        </ul>
                        <a href="/register" className="block text-center bg-soft-gray p-4 rounded-2xl font-bold hover:bg-primary-blue hover:text-white transition">Choose Plan</a>
                    </Card>
                ))}
            </div>
        </PublicLayout>
    );
}
