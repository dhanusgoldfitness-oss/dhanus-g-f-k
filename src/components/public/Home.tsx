import PublicLayout from './PublicLayout';

export default function Home() {
    return (
        <PublicLayout>
            <div className="text-center space-y-6">
                <h1 className="text-5xl font-bold">DGF AI SEO – One Click Website Optimization</h1>
                <p className="text-xl text-subtext">Analyze, fix, rank, and report your website SEO automatically with AI.</p>
                <div className="flex gap-4 justify-center">
                    <a href="/register" className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-bold text-lg">Start Free SEO Audit</a>
                    <a href="/demo" className="bg-soft-gray px-8 py-4 rounded-2xl font-bold text-lg">View Live Demo</a>
                </div>
            </div>
        </PublicLayout>
    );
}
