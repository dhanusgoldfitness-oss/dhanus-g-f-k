import React, { useState } from 'react';
import { Copy, FileText, MessageSquare, Mail, RefreshCw, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
    <div className={`bg-white rounded-3xl p-6 shadow-sm border border-gray-100 ${className}`} {...props}>
        {children}
    </div>
);

const TemplateCard = ({ title, category, content, type, onCopy, ...props }: { title: string, category: string, content: string, type: 'WhatsApp' | 'Email', onCopy: (c: string) => void, [key: string]: any }) => (
    <Card className="flex flex-col">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h3 className="font-bold text-[#222222]">{title}</h3>
                <span className="text-xs bg-[#EDEAE6] px-2 py-1 rounded-full text-[#7B7B7B]">{category}</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${type === 'WhatsApp' ? 'bg-[#35C759] text-white' : 'bg-[#1A8FFF] text-white'}`}>
                {type}
            </span>
        </div>
        <p className="text-sm text-[#222222] italic mb-6 flex-grow bg-[#F5F4F2] p-4 rounded-xl">{content}</p>
        <button 
            onClick={() => onCopy(content)}
            className="flex items-center justify-center gap-2 w-full bg-[#EDEAE6] text-[#222222] py-3 rounded-full hover:bg-gray-200 transition font-medium"
        >
            <Copy size={16} /> Copy Template
        </button>
    </Card>
);

const SalesTemplates = () => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const templates = [
    { title: 'New Lead Follow-Up', category: 'Leads', type: 'WhatsApp' as const, content: 'Hi {{client_name}}, thank you for your interest in DGF AI SEO. We help businesses check website SEO score, find ranking issues, generate AI fixes, and create professional SEO reports in one click. Please share your website link. I’ll help you run a free SEO audit.' },
    { title: 'Free SEO Audit Offer', category: 'Leads', type: 'WhatsApp' as const, content: 'Hi {{client_name}}, we can run a free SEO audit for your website: {{website_url}}. You will get: SEO score, Website errors, Page speed issues, Keyword suggestions, AI improvement recommendations. Shall I start the free audit now?' },
    { title: 'After Demo Follow-Up', category: 'Demo', type: 'WhatsApp' as const, content: 'Hi {{client_name}}, thank you for watching the DGF AI SEO demo. As discussed, the platform helps you: Audit website, Find SEO errors, Generate AI fixes, Research keywords, Compare competitors, Download client-ready SEO reports. You can start with the Free Audit plan and upgrade anytime.' },
    { title: 'Pricing Follow-Up', category: 'Pricing', type: 'WhatsApp' as const, content: 'Hi {{client_name}}, here are the DGF AI SEO plans: Free Audit: ₹0, Starter: ₹999/month, Professional: ₹2999/month, Agency: ₹7999/month, Enterprise: Custom Pricing. For your requirement, I recommend: {{recommended_plan}}. Would you like me to activate this plan?' },
    { title: 'Report Ready', category: 'Client', type: 'WhatsApp' as const, content: 'Hi {{client_name}}, your SEO report for {{website_url}} is ready. Report includes: SEO score, Website audit, Keyword suggestions, Competitor insights, AI recommendations, 30-day action plan. You can view or download it here: {{report_link}}' }
  ];

  return (
    <div className="p-8 space-y-12 bg-[#F5F4F2] min-h-screen">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-[#222222]">Sales Follow-Up Templates</h1>
        <p className="text-[#7B7B7B] mt-2 text-lg">Ready-to-send WhatsApp and email templates for leads, demos, pricing, and onboarding.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map(t => <TemplateCard key={t.title} {...t} onCopy={copyToClipboard} />)}
      </div>

      <section className="flex flex-wrap gap-4">
        <button className="flex items-center gap-2 bg-[#1A8FFF] text-white px-6 py-3 rounded-full hover:bg-opacity-90 transition font-medium">
            <RefreshCw size={18}/> Add New Template
        </button>
        <button className="flex items-center gap-2 bg-[#FFB545] text-white px-6 py-3 rounded-full hover:bg-opacity-90 transition font-medium">
            <FileText size={18}/> Create Follow-Up Task
        </button>
      </section>
      
      {copied && (<div className="fixed bottom-8 right-8 bg-[#35C759] text-white px-6 py-3 rounded-full shadow-lg">Template Copied!</div>)}
    </div>
  );
};

export default SalesTemplates;
