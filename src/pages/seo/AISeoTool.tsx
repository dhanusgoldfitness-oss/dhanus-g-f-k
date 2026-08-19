import { SEOHead } from '../../components/SEOHead';
import { HeroSection, FeatureSection, FAQSection } from '../../components/SEOPageBuilder';

const AISeoTool = () => {
    return (
        <div className="bg-[#F5F4F2] min-h-screen">
            <SEOHead 
                title="AI SEO Tool for Website Optimization"
                description="DGF AI SEO is an AI SEO tool that helps businesses audit websites, generate SEO fixes, research keywords, and create reports automatically."
                keywords="AI SEO tool, website optimization, SEO automation"
            />
            <HeroSection 
                title="AI SEO Tool for Smarter Website Optimization"
                desc="DGF AI SEO is an AI SEO tool that helps businesses audit websites, generate SEO fixes, research keywords, and create reports automatically."
                ctaText="Start Free SEO Audit"
            />
            <FeatureSection 
                title="Key Features for Intelligent SEO"
                features={[
                    { title: "Smart Audit", desc: "Instantly scan your website for critical SEO errors." },
                    { title: "AI Fixes", desc: "Get AI-generated suggestions to fix meta tags and structure." },
                    { title: "Keyword AI", desc: "Discover high-ranking keywords powered by AI insights." }
                ]}
            />
            <FAQSection 
                faqs={[
                    { q: "How does the AI SEO tool work?", a: "It uses advanced AI models to scan your site, analyze structure, and compare with search patterns." },
                    { q: "Can I use it for free?", a: "Yes, we offer a free SEO audit plan to get started." }
                ]}
            />
        </div>
    );
};

export default AISeoTool;
