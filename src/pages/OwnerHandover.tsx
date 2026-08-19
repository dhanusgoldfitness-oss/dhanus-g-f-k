import React from 'react';
import { Shield, Settings, Server, Mail, Zap, FileText, CheckCircle, AlertTriangle, BookOpen, Clipboard, RefreshCw, Key, Database, Globe, Download } from 'lucide-react';

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
    <div className={`bg-white rounded-3xl p-6 shadow-sm border border-gray-100 ${className}`} {...props}>
        {children}
    </div>
);

const OwnerHandover = () => {
  return (
    <div className="p-8 space-y-12 bg-[#F5F4F2] min-h-screen">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-[#222222]">Owner Handover Guide</h1>
        <p className="text-[#7B7B7B] mt-2 text-lg">Everything needed to manage, deploy, test, and launch DGF AI SEO.</p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
            <h2 className="text-2xl font-semibold mb-4 flex items-center"><BookOpen className="mr-3 text-[#1A8FFF]" /> App Overview</h2>
            <p className="text-[#222222]"><strong>App Name:</strong> DGF AI SEO</p>
            <p className="text-[#222222]"><strong>Purpose:</strong> One Click AI SEO Optimization SaaS Platform</p>
        </Card>
        <Card>
            <h2 className="text-2xl font-semibold mb-4 flex items-center"><Clipboard className="mr-3 text-[#FFB545]" /> Launch Readiness Score</h2>
            <div className="w-full bg-[#EDEAE6] rounded-full h-4">
                <div className="bg-[#35C759] h-4 rounded-full" style={{ width: '85%' }}></div>
            </div>
            <p className="text-[#35C759] mt-2 font-medium">85/100 - Almost ready for launch!</p>
        </Card>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-[#222222]">Admin Login Guide (Demo)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {['Super Admin', 'Agency Owner', 'SEO Staff', 'Client'].map(role => (
                <Card key={role}>
                    <h3 className="font-bold underline mb-2">{role}</h3>
                    <p className="text-sm font-mono text-[#222222]">{role.toLowerCase().replace(' ', '')}@dgfaiseo.com</p>
                    <p className="text-sm font-mono text-[#7B7B7B]">Demo@12345</p>
                </Card>
            ))}
        </div>
        <p className="text-red-500 mt-4 text-sm font-medium">⚠️ Demo accounts must be disabled before production launch.</p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
            <h2 className="text-2xl font-semibold mb-4 flex items-center"><Key className="mr-3 text-[#1A8FFF]" /> Env Variables</h2>
            <pre className="text-xs bg-[#EDEAE6] p-4 rounded-xl overflow-x-auto text-[#222222]">
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_RAZORPAY_KEY_ID=...
...
            </pre>
            <p className="text-[#7B7B7B] mt-4 text-sm">Never expose backend-only keys (Supabase Service Role, API keys) in frontend code.</p>
        </Card>
        <Card>
            <h2 className="text-2xl font-semibold mb-4 flex items-center"><Database className="mr-3 text-[#1A8FFF]" /> Setup Checklist</h2>
            <ul className="list-disc list-inside space-y-1 text-[#222222] text-sm">
                <li>Create Supabase project</li>
                <li>Run SQL schema</li>
                <li>Enable RLS & Storage</li>
                <li>Configure Razorpay keys</li>
                <li>Setup Email SMTP</li>
                <li>Connect Google APIs</li>
            </ul>
        </Card>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-[#222222]">Deployment & Maintenance</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
                <h3 className="font-bold mb-2 flex items-center"><Globe className="mr-2" /> Deployment</h3>
                <p className="text-sm text-[#7B7B7B]">Use Vercel or Netlify. Set <code className="bg-[#EDEAE6] px-1 rounded">npm run build</code>, output to <code className="bg-[#EDEAE6] px-1 rounded">dist</code>, setup SPA rewrites.</p>
            </Card>
            <Card>
                <h3 className="font-bold mb-2 flex items-center"><Settings className="mr-2" /> Daily Ops</h3>
                <p className="text-sm text-[#7B7B7B]">Monitor dashboard, failed payments, support tickets, and automation logs.</p>
            </Card>
            <Card>
                <h3 className="font-bold mb-2 flex items-center"><AlertTriangle className="mr-2" /> Error Fixes</h3>
                <p className="text-sm text-[#7B7B7B]">Check console, routes, environment variables, and RLS permissions.</p>
            </Card>
        </div>
      </section>
      
      <section className="flex flex-wrap gap-4">
        <button className="flex items-center gap-2 bg-[#1A8FFF] text-white px-6 py-3 rounded-full hover:bg-opacity-90 transition font-medium">
            <RefreshCw size={18}/> Run Full App Test
        </button>
        <button className="flex items-center gap-2 bg-[#FFB545] text-white px-6 py-3 rounded-full hover:bg-opacity-90 transition font-medium">
            <FileText size={18}/> Download Full Guide
        </button>
      </section>
    </div>
  );
};

export default OwnerHandover;
