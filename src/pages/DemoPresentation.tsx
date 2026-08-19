import React, { useState } from 'react';
import { 
  Play, Presentation, BookOpen, AlertTriangle, Zap, FileText, 
  DollarSign, CheckCircle2, MessageSquare, ClipboardCheck, 
  ArrowRight, Search, BarChart3, Copy 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
    <div className={`bg-white rounded-3xl p-6 shadow-sm border border-gray-100 ${className}`} {...props}>
        {children}
    </div>
);

const DemoStep = ({ title, children, icon: Icon }: { title: string, children: React.ReactNode, icon: any }) => (
    <Card className="mb-6">
        <h3 className="text-xl font-semibold mb-3 flex items-center text-[#222222]">
            <Icon className="mr-3 text-[#1A8FFF]" size={24} /> {title}
        </h3>
        <div className="text-[#7B7B7B]">{children}</div>
    </Card>
);

const DemoPresentation = () => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const followUpMessage = "Hi, thank you for watching the DGF AI SEO demo. As discussed, this platform helps you audit your website, find SEO errors, generate AI fixes, and create professional reports. You can start with a free SEO audit and upgrade when you are ready.";

  return (
    <div className="p-8 space-y-12 bg-[#F5F4F2] min-h-screen">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-[#222222]">Client Demo Presentation</h1>
        <p className="text-[#7B7B7B] mt-2 text-lg">Step-by-step sales demo flow for presenting DGF AI SEO to clients.</p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <DemoStep title="Opening Script" icon={Play}>
            "Hi, today I’ll show you DGF AI SEO, a one-click AI SEO optimization platform. It helps businesses check their website SEO score, find ranking problems, generate AI fixes, and create professional SEO reports automatically."
        </DemoStep>
        <DemoStep title="Value Proposition" icon={Zap}>
            "DGF AI SEO solves SEO headaches by giving you a simple dashboard where you enter your website URL, run an SEO audit, get AI suggestions, optimize important SEO areas, and download a client-ready PDF report."
        </DemoStep>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-[#222222]">Live Demo Flow</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[ 
                { title: '1. Landing Page', desc: 'Premium design, clear CTA.' },
                { title: '2. Dashboard', desc: 'SEO overview & health metrics.' },
                { title: '3. Website Audit', desc: 'Run audit, see issues & AI tips.' },
                { title: '4. One-Click Optimize', desc: 'Apply fixes automatically.' },
                { title: '5. AI SEO Assistant', desc: 'Get instant insights.' },
                { title: '6. Reports', desc: 'Download branded PDF reports.' }
            ].map(step => (
                <Card key={step.title} className="hover:border-[#1A8FFF] transition">
                    <h3 className="font-bold text-[#222222] mb-1">{step.title}</h3>
                    <p className="text-sm text-[#7B7B7B]">{step.desc}</p>
                </Card>
            ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <DemoStep title="Objection Handling" icon={AlertTriangle}>
            <ul className="space-y-2 text-sm">
                <li><strong>"Guarantee ranking?"</strong> → No, but it fixes problems that block ranking.</li>
                <li><strong>"Already have SEO person?"</strong> → This makes them work faster.</li>
                <li><strong>"Difficult to use?"</strong> → No: enter URL, audit, optimize, download report.</li>
            </ul>
        </DemoStep>
        <DemoStep title="Follow-up Plan" icon={MessageSquare}>
            <p className="text-sm mb-4">Send this message after the demo:</p>
            <div className="bg-[#EDEAE6] p-4 rounded-xl text-[#222222] text-sm italic">
                "{followUpMessage}"
            </div>
            <button 
                onClick={() => copyToClipboard(followUpMessage)}
                className="mt-3 text-[#1A8FFF] font-medium flex items-center hover:underline"
            >
                <Copy size={16} className="mr-2" /> {copied ? "Copied!" : "Copy Follow-up"}
            </button>
        </DemoStep>
      </section>

      <section className="flex flex-wrap gap-4">
        <button onClick={() => navigate('/website-audit')} className="flex items-center gap-2 bg-[#1A8FFF] text-white px-6 py-3 rounded-full hover:bg-opacity-90 transition font-medium">
            <Search size={18}/> Run Demo Audit
        </button>
        <button onClick={() => navigate('/pricing')} className="flex items-center gap-2 bg-[#FFB545] text-white px-6 py-3 rounded-full hover:bg-opacity-90 transition font-medium">
            <DollarSign size={18}/> Open Pricing
        </button>
      </section>
    </div>
  );
};

export default DemoPresentation;
