import React from 'react';
import { ArrowRight, CheckCircle, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
    <div className={`bg-white rounded-3xl p-8 shadow-sm border border-gray-100 ${className}`} {...props}>
        {children}
    </div>
);

export const HeroSection = ({ title, desc, ctaText }: { title: string, desc: string, ctaText: string }) => {
    const navigate = useNavigate();
    return (
        <section className="text-center py-16">
            <h1 className="text-5xl font-bold text-[#222222] mb-6 tracking-tight">{title}</h1>
            <p className="text-xl text-[#7B7B7B] mb-10 max-w-2xl mx-auto">{desc}</p>
            <button onClick={() => navigate('/register')} className="bg-[#1A8FFF] text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-opacity-90 transition flex items-center gap-2 mx-auto">
                {ctaText} <ArrowRight size={20} />
            </button>
        </section>
    );
};

export const FeatureSection = ({ title, features }: { title: string, features: { title: string, desc: string }[] }) => (
    <section className="py-16">
        <h2 className="text-3xl font-bold text-[#222222] mb-12 text-center">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f, i) => (
                <Card key={i}>
                    <Zap className="text-[#FFB545] mb-4" size={32} />
                    <h3 className="text-xl font-semibold mb-3">{f.title}</h3>
                    <p className="text-[#7B7B7B]">{f.desc}</p>
                </Card>
            ))}
        </div>
    </section>
);

export const FAQSection = ({ faqs }: { faqs: { q: string, a: string }[] }) => (
    <section className="py-16 bg-[#F5F4F2]">
        <h2 className="text-3xl font-bold text-[#222222] mb-12 text-center">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto space-y-6">
            {faqs.map((f, i) => (
                <Card key={i}>
                    <h3 className="font-semibold text-lg mb-2">{f.q}</h3>
                    <p className="text-[#7B7B7B]">{f.a}</p>
                </Card>
            ))}
        </div>
    </section>
);
