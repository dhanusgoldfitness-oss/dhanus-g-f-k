import React, { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { SEOHead } from '../../components/SEOHead';
import { 
  ArrowRight, ShieldAlert, CheckCircle2, Zap, HelpCircle, 
  Layers, ChevronRight, Phone, MessageSquare, AlertCircle
} from 'lucide-react';

interface SEOPageData {
  title: string;
  description: string;
  h1: string;
  cta: string;
  problem: string;
  problemPoints: string[];
  solution: string;
  solutionPoints: string[];
  features: { title: string; desc: string }[];
  benefits: { title: string; desc: string }[];
  howItWorks: string[];
  faqs: { q: string; a: string }[];
}

const seoPagesConfig: Record<string, SEOPageData> = {
  '/ai-seo-tool': {
    title: 'AI SEO Tool for Website Optimization | DGF AI SEO',
    description: 'DGF AI SEO is an AI SEO tool that helps businesses audit websites, generate SEO fixes, research keywords, and create reports automatically.',
    h1: 'AI SEO Tool for Smarter Website Optimization',
    cta: 'Start Free SEO Audit',
    problem: 'Traditional SEO is slow, expensive, and complex. Business owners spend thousands of dollars on expensive agencies or waste hours doing manual SEO checks that are out of date by the time they are finished.',
    problemPoints: [
      'Overwhelming dashboards with no actionable insights.',
      'Extremely high retainer fees for professional agency help.',
      'Manual analysis that takes days or weeks to complete.'
    ],
    solution: 'DGF AI SEO acts as your 24/7 automated expert. It scans your website, pinpoints structural or meta errors instantly, and gives you copy-paste fixes written by advanced AI model intelligence.',
    solutionPoints: [
      'Instant AI-powered content & meta tags optimization.',
      'Actionable recommendations that actually move search ranks.',
      'Automated monitoring that alerts you the minute an issue appears.'
    ],
    features: [
      { title: 'Generative Meta Engine', desc: 'Auto-write meta titles and description tags that search engines love.' },
      { title: 'Automated Site Sweeper', desc: 'Identify core crawl blocks, speed bottlenecks, and broken links.' },
      { title: 'AI Copy Improver', desc: 'Revamp low-value web pages into highly structured, context-rich SEO content.' }
    ],
    benefits: [
      { title: 'Save Time & Stress', desc: 'No more guess-work or manual audits. Get straight-to-the-point AI guidelines in seconds.' },
      { title: 'Cut Monthly Expenses', desc: 'Reduce your dependencies on expensive freelancers or premium third-party search subscriptions.' },
      { title: 'Rank Faster on Google', desc: 'Apply precise, context-aware suggestions backed by verified search index requirements.' }
    ],
    howItWorks: [
      'Enter your website link in our secure DGF search audit container.',
      'Our AI analyzes your site structural metrics and keyword performance.',
      'Review and apply clear copy-paste meta fixes to boost page relevance.'
    ],
    faqs: [
      { q: 'What makes DGF AI SEO different from other tools?', a: 'DGF AI SEO integrates automated audits with generative AI, meaning we do not just find issues—we actually write the exact content fixes for you in one click.' },
      { q: 'Is there a free trial?', a: 'Yes! You can run your first full website audit completely free with no credit card required.' }
    ]
  },
  '/one-click-seo-optimization': {
    title: 'One Click SEO Optimization Software | DGF AI SEO',
    description: 'Optimize your website SEO in one click with AI-powered audit, meta suggestions, keyword ideas, technical checks, and PDF reports.',
    h1: 'One Click SEO Optimization for Businesses and Agencies',
    cta: 'Optimize Your Website',
    problem: 'Sifting through hundreds of technical audit warnings, canonical errors, and micro-markup guidelines is a nightmare for non-technical users.',
    problemPoints: [
      'Learning complex code and structural JSON-LD schemas.',
      'Wasting hours manually rewriting duplicated description tags.',
      'No clear prioritizations on which fixes deliver the highest search impact.'
    ],
    solution: 'Our one-click optimization suite automatically generates corrected headers, structured tags, and schema scripts so you can repair critical errors without touching complex database backends.',
    solutionPoints: [
      'Automatic meta generation based on live page context.',
      'Direct copy-paste scripts for local schema and page parameters.',
      'Sequential, high-impact checklist that fixes critical problems first.'
    ],
    features: [
      { title: 'Auto-Sitemap Sync', desc: 'Map and update all active page paths with search spiders automatically.' },
      { title: 'One-Click Schema Builders', desc: 'Deploy LocalBusiness, FAQ, and Article schemas without writing code.' },
      { title: 'Smart Image Compactor', desc: 'Track and optimize large visual payloads blocking swift page loads.' }
    ],
    benefits: [
      { title: 'Zero Coding Skills Needed', desc: 'Perfect for business owners, local gyms, SaaS startups, and freelancers.' },
      { title: 'Immediate Core Web Vital Boost', desc: 'Improve page speed, mobile adaptability, and conversion cues in one click.' },
      { title: 'Scale Your Client Work', desc: 'Optimize dozens of websites simultaneously without increasing headcount.' }
    ],
    howItWorks: [
      'Select any active project website on your unified master dashboard.',
      'Click "Run One-Click Optimization" to generate context-relevant updates.',
      'Apply custom-tailored meta and tag fixes instantly to live code.'
    ],
    faqs: [
      { q: 'Do I need developer experience to use this?', a: 'Not at all. We provide pre-written blocks that you can easily copy and paste directly into your CMS or HTML builder.' },
      { q: 'Does it work for WordPress and Shopify sites?', a: 'Yes, DGF AI SEO works seamlessly with all popular builders, including custom React sites, WordPress, Shopify, Webflow, and more.' }
    ]
  },
  '/website-audit-tool': {
    title: 'Website Audit Tool for SEO Errors | DGF AI SEO',
    description: 'Find SEO issues, page speed problems, missing meta tags, broken links, and improvement opportunities with DGF AI SEO website audit tool.',
    h1: 'Website Audit Tool to Find and Fix SEO Problems',
    cta: 'Run Website Audit',
    problem: 'Search engines are constantly updating their crawlers. An issue as simple as a broken image or a slow page on mobile can tank your entire domain ranking overnight without you noticing.',
    problemPoints: [
      'Hidden speed blocks and uncompressed images slowing pages down.',
      'Undetected duplicate h1 headers triggering search penalties.',
      'Poor accessibility barriers turning away mobile prospects.'
    ],
    solution: 'Our Website Audit MVP runs an automated, multi-point diagnostic scan across all URLs from your sitemap, providing real-time overall health, SEO, Speed, Mobile, and Accessibility scores.',
    solutionPoints: [
      'Deep technical sweeps that trace broken links and speed bottlenecks.',
      'Clear, color-coded severity cards (Critical, High, Medium).',
      'Actionable diagnostics that explain why an issue matters and how to resolve it.'
    ],
    features: [
      { title: 'Full Sitemap Scan', desc: 'Audits Homepage, Services, Gallery, Trainers, Transformations, and Blog pages.' },
      { title: 'Core Web Vitals Tracker', desc: 'Real-time readings for FCP, LCP, CLS, and Time to Interactive.' },
      { title: 'Local Schema Validator', desc: 'Confirms existence of structured business listings and schema markup.' }
    ],
    benefits: [
      { title: 'Comprehensive Site Health Check', desc: 'Know exactly where your website stands on search crawlers.' },
      { title: 'Stop Traffic Bleed', desc: 'Instantly catch and fix critical issues before they impact user traffic.' },
      { title: 'Satisfy Mobile Users', desc: 'Diagnose and improve above-the-fold content visibility for mobile views.' }
    ],
    howItWorks: [
      'Enter your domain or sitemap URL into our smart auditing input.',
      'Run a comprehensive, real-time scan across your primary site architecture.',
      'Examine the visual scorecards and step-by-step resolution guidelines.'
    ],
    faqs: [
      { q: 'How long does a website audit scan take?', a: 'Our high-performance auditor completes a full multi-page crawl in under 10 seconds.' },
      { q: 'How often should I run website audits?', a: 'We recommend running a fresh audit scan after every content update or major layout revision.' }
    ]
  },
  '/seo-report-generator': {
    title: 'SEO Report Generator for Agencies | DGF AI SEO',
    description: 'Generate professional SEO reports with audit scores, keyword rankings, competitor insights, AI recommendations, and action plans.',
    h1: 'Professional SEO Report Generator',
    cta: 'Generate SEO Report',
    problem: 'Creating client-facing SEO status sheets takes hours of manual screenshotting, spreadsheet formatting, and metric sorting.',
    problemPoints: [
      'Clunky tools that export ugly, unreadable Excel sheets.',
      'Hours spent drafting hand-written summaries for every client.',
      'Difficulty presenting complex technical SEO metrics in a simple visual way.'
    ],
    solution: 'DGF AI SEO Report Generator turns complex site logs into beautiful, client-ready PDF summaries complete with your branding, clear scores, and automated step-by-step action plans.',
    solutionPoints: [
      'Fully customizable client PDF reports generated in one click.',
      'Elegant visual charts showing audit health and speed indicators.',
      'AI-authored executive summaries explaining growth plans simply.'
    ],
    features: [
      { title: 'Dynamic White-Label PDF', desc: 'Apply custom agency logos, specific palettes, and contact details.' },
      { title: 'Categorized Action Items', desc: 'Group fixes into clean, understandable worklists for your team.' },
      { title: 'Instant Sharing', desc: 'Generate secure, responsive web-links to email or WhatsApp directly to clients.' }
    ],
    benefits: [
      { title: 'Boost Client Trust', desc: 'Send clear, professional, and visually spectacular weekly summaries.' },
      { title: 'Save Valuable Hours', desc: 'Automate manual reporting tasks so you can focus on driving search traffic.' },
      { title: 'Close Leads Effortlessly', desc: 'Use free automated audits as a powerful hook to onboard prospect accounts.' }
    ],
    howItWorks: [
      'Select a website audit project from your professional agency dashboard.',
      'Configure report templates with specific branding parameters.',
      'Download the polished PDF report or copy the direct client share-link.'
    ],
    faqs: [
      { q: 'Can I add my agency logo to the reports?', a: 'Yes! Our white-label suite allows full customization of logos, headers, and contact info.' },
      { q: 'In what formats can I export reports?', a: 'You can export report summaries as high-quality PDF documents or share them via private live web links.' }
    ]
  },
  '/keyword-research-tool': {
    title: 'Keyword Research Tool with AI Suggestions | DGF AI SEO',
    description: 'Find primary keywords, long-tail keywords, local SEO keywords, search intent ideas, and blog topic suggestions using DGF AI SEO.',
    h1: 'AI Keyword Research Tool for Better Ranking',
    cta: 'Find Keywords',
    problem: 'Targeting high-difficulty, generic keywords is a recipe for endless stagnation. Many businesses target keywords they have zero chance of ranking for.',
    problemPoints: [
      'High search volume keywords dominated by massive global brands.',
      'Missing out on highly profitable long-tail, hyper-local keywords.',
      'Not understanding search intent (informational vs transactional).'
    ],
    solution: 'Our AI Keyword Research Tool uncovers hidden, low-competition search phrases and local queries, providing estimated volumes, keyword difficulty, and intent profiling.',
    solutionPoints: [
      'Long-tail query miner that surfaces low-competition search terms.',
      'Localized keyword suggestions for regional visibility.',
      'AI blog topic recommendations based on high-intent search phrases.'
    ],
    features: [
      { title: 'Search Volume Estimator', desc: 'Track estimated regional search volumes and CPC parameters.' },
      { title: 'Difficulty Analyzer', desc: 'Determine search competitiveness scores to find low-hanging fruits.' },
      { title: 'Intent Profiler', desc: 'Verify if searchers intend to buy, compare, or simply read.' }
    ],
    benefits: [
      { title: 'Target Profitable Traffic', desc: 'Attract highly qualified prospects who are ready to make a purchase.' },
      { title: 'Unlock Content Ideas', desc: 'Generate months worth of optimized blog topics in a few seconds.' },
      { title: 'Dominate Local Search', desc: 'Identify geographical phrases that drive immediate physical foot-traffic.' }
    ],
    howItWorks: [
      'Type any broad industry term or seed keyword into our research finder.',
      'Filter results by search volume, competitiveness, or intent.',
      'Add target keywords to your active campaign for constant rank tracking.'
    ],
    faqs: [
      { q: 'What is keyword difficulty?', a: 'It measures how competitive a search term is, on a scale of 0 to 100. Lower scores are easier for new sites to rank for.' },
      { q: 'Can it suggest local keywords?', a: 'Absolutely. You can find region-specific long-tail phrases to target customers near your business location.' }
    ]
  },
  '/competitor-analysis-tool': {
    title: 'SEO Competitor Analysis Tool | DGF AI SEO',
    description: 'Compare websites, find keyword gaps, content gaps, backlink opportunities, and competitor SEO insights using DGF AI SEO.',
    h1: 'SEO Competitor Analysis Tool for Growth',
    cta: 'Analyze Competitor',
    problem: 'Trying to grow your organic traffic without monitoring your competitors is like flying completely blind. You miss out on what is already working in your niche.',
    problemPoints: [
      'No idea what keywords are bringing traffic to your competitors.',
      'Overlooking crucial structural page elements that competitors use.',
      'Unaware of content gaps that you could easily write and rank for.'
    ],
    solution: 'Expose your competitors strategies. DGF AI SEO inspects rival URLs, checks their performance parameters, maps keyword overlaps, and provides clear optimization tips to outrank them.',
    solutionPoints: [
      'Detailed site comparisons side-by-side with your domain.',
      'Traffic-driving keyword identification and content gaps mapping.',
      'Strategic structural suggestions to match and surpass their scores.'
    ],
    features: [
      { title: 'Keyword Gap Matrix', desc: 'Reveal keywords your competitors rank for, but your website misses.' },
      { title: 'Rival Speed Benchmarker', desc: 'Compare your site speed and core web vitals with top competitors.' },
      { title: 'Structural Strategy Miner', desc: 'Analyze rival header arrangements, metadata quality, and CTAs.' }
    ],
    benefits: [
      { title: 'Steal Organic Market Share', desc: 'Target your competitors top traffic channels to capture their customers.' },
      { title: 'Reverse Engineer Success', desc: 'Use proven on-page strategies instead of wasting time testing blind.' },
      { title: 'Stay Ahead of Trends', desc: 'Get alerts when competitors optimize for new seasonal keywords.' }
    ],
    howItWorks: [
      'Enter your competitor website link into our analyzer page.',
      'Compare audit parameters and core organic metrics side-by-side.',
      'Implement AI recommendations to close keyword and structure gaps.'
    ],
    faqs: [
      { q: 'Can I track multiple competitors?', a: 'Yes! You can configure and monitor multiple rival domains within our professional dashboards.' },
      { q: 'How detailed is the keyword gap analysis?', a: 'The analyzer lists exactly which high-volume queries map to competitor pages, sorted by search visibility.' }
    ]
  },
  '/local-seo-software': {
    title: 'Local SEO Software for Business Owners | DGF AI SEO',
    description: 'Improve local visibility with local keyword ideas, Google Business Profile insights, location SEO suggestions, and local SEO reports.',
    h1: 'Local SEO Software for Growing Local Businesses',
    cta: 'Start Local SEO Audit',
    problem: 'Local business owners struggle to appear on local search packs or maps. You are missing out on daily nearby customers looking for your exact services.',
    problemPoints: [
      'Not ranking for "near me" or localized town searches.',
      'Incomplete directory details causing trust drops in map algorithms.',
      'Missing local structured schemas on contact and location pages.'
    ],
    solution: 'DGF AI SEO Local Suite optimizes your presence for regional maps and local queries. Generate local keyword lists, build contact schemas, and streamline localized SEO parameters.',
    solutionPoints: [
      'Automated LocalBusiness schema generator to boost map listings.',
      'Geographical keyword suggestions for specific neighborhoods.',
      'Google Business Profile setup checkups and location page audits.'
    ],
    features: [
      { title: 'Neighborhood Keyword Miner', desc: 'Find long-tail keywords matching your specific town and regions.' },
      { title: 'JSON-LD Location Builder', desc: 'Auto-generate structured map schemas with address, hours, and phone.' },
      { title: 'Local Pack Tracker', desc: 'Track local map presence and customer click intent markers.' }
    ],
    benefits: [
      { title: 'Drive Physical Store Traffic', desc: 'Attract local clients looking for immediate physical solutions nearby.' },
      { title: 'Dominate Mobile Search Pack', desc: 'Appear at the absolute top of mobile results maps where intent is highest.' },
      { title: 'Establish Local Trust', desc: 'Ensure accurate contact details across search engines to maximize map authority.' }
    ],
    howItWorks: [
      'Define your primary target city, neighborhood, or operational zones.',
      'Embed our pre-built LocalBusiness JSON-LD schema into your contact pages.',
      'Integrate neighborhood keywords naturally within H1, H2 headers and body text.'
    ],
    faqs: [
      { q: 'Will this help my gym or local business rank on maps?', a: 'Absolutely! Our tool is specifically optimized to help local service providers, gyms, and stores rank for localized "near me" searches.' },
      { q: 'What is local business schema?', a: 'It is a code snippet that tells Google your exact address, operating hours, and coordinates so you appear on local maps.' }
    ]
  },
  '/seo-software-for-agencies': {
    title: 'SEO Software for Agencies and Freelancers | DGF AI SEO',
    description: 'Manage clients, audits, reports, keyword research, competitor analysis, billing, and white-label SEO workflows in one platform.',
    h1: 'SEO Software Built for Agencies and Freelancers',
    cta: 'Start Agency Plan',
    problem: 'Agencies waste dozens of hours every week switching between clunky dashboards, manual report drafting, billing systems, and customer notes.',
    problemPoints: [
      'Paying thousands of dollars for 5 different SEO tool subscriptions.',
      'Struggling to showcase tangible SEO value to non-technical clients.',
      'Messy client onboarding workflows with delayed deliverables.'
    ],
    solution: 'DGF AI SEO provides a unified white-labeled hub for professional agencies. Run audits, track keywords, manage client CRM profiles, and share branded PDF reports all in one dashboard.',
    solutionPoints: [
      'Consolidate your entire SEO stack into one high-performance SaaS.',
      'Create and manage separate client profiles with dedicated project trackers.',
      'Automated white-label reporting that showcases clear organic growth.'
    ],
    features: [
      { title: 'Integrated Client CRM', desc: 'Keep track of client URLs, target keywords, notes, and contact details.' },
      { title: 'Team Access Controls', desc: 'Add SEO staff or managers with custom platform view permissions.' },
      { title: 'Pre-Built Follow-Up Templates', desc: 'Ready-to-use WhatsApp and email templates to keep clients informed.' }
    ],
    benefits: [
      { title: 'Multiply Profit Margins', desc: 'Eliminate expensive tool bloat and save hours of manual developer tasks.' },
      { title: 'Scale Your Portfolio', desc: 'Onboard and service three times as many accounts without overworking your staff.' },
      { title: 'Deliver Exceptional Quality', desc: 'Provide beautiful, highly actionable deliverables that clients understand.' }
    ],
    howItWorks: [
      'Register your agency and configure your custom brand colors and logos.',
      'Onboard client sites as independent, organized project containers.',
      'Generate and share branded reports weekly via email or WhatsApp.'
    ],
    faqs: [
      { q: 'How many clients can I manage?', a: 'Our Agency tier supports managing unlimited clients and projects with full white-label capabilities.' },
      { q: 'Can my staff use the platform?', a: 'Yes, our platform supports multi-user access controls so your entire team can collaborate securely.' }
    ]
  },
  '/white-label-seo-reports': {
    title: 'White Label SEO Reports for Agencies | DGF AI SEO',
    description: 'Create branded SEO reports with your agency logo, colors, client data, SEO scores, AI recommendations, and PDF downloads.',
    h1: 'White Label SEO Reports for Professional Agencies',
    cta: 'Create Branded Report',
    problem: 'Sending generic third-party SEO reports makes your agency look unprofessional. Clients want to see your custom brand expertise on every deliverable.',
    problemPoints: [
      'Generic report branding that diminishes your agency authority.',
      'Ugly default PDF layouts that are difficult for clients to read.',
      'Inability to customize specific highlights, notes, and action plans.'
    ],
    solution: 'Generate fully branded, gorgeous SEO status reports that carry your custom logo, agency colors, custom notes, and automatic AI-generated recommendations in seconds.',
    solutionPoints: [
      'Replace all DGF AI SEO branding with your specific agency profile.',
      'Custom color themes that match your brand identity perfectly.',
      'Add custom executive commentary and priority checklists for your client.'
    ],
    features: [
      { title: 'Custom Logo Uploader', desc: 'Drag-and-drop your agency logo directly onto client PDFs.' },
      { title: 'Executive Notes Section', desc: 'Embed custom analysis and follow-up steps into reports.' },
      { title: 'Interactive Web Links', desc: 'Provide responsive, scrollable report links for web browser viewing.' }
    ],
    benefits: [
      { title: 'Command Premium Fees', desc: 'Look like a tier-one digital agency with pristine, bespoke status reports.' },
      { title: 'Retain Clients Longer', desc: 'Explain organic search gains with simple, highly professional layouts.' },
      { title: 'Instant Lead Magnet', desc: 'Deploy free branded scans on your site to attract high-value business leads.' }
    ],
    howItWorks: [
      'Upload your corporate agency logo and define your brand color palette.',
      'Generate a comprehensive SEO scan on your client website project.',
      'Export the report to custom PDF or copy the private client web-link.'
    ],
    faqs: [
      { q: 'Does DGF AI SEO branding appear on white-label reports?', a: 'No. On white-labeled plans, all references to DGF AI SEO are completely hidden and replaced with your agency identity.' },
      { q: 'Can I add custom notes to individual pages?', a: 'Yes, you can edit the report headings and append custom executive summaries.' }
    ]
  },
  '/ai-seo-assistant': {
    title: 'AI SEO Assistant for Website Ranking Help | DGF AI SEO',
    description: 'Ask AI for SEO suggestions, meta titles, meta descriptions, blog ideas, keyword strategy, audit summaries, and ranking improvement steps.',
    h1: 'AI SEO Assistant for Fast SEO Help',
    cta: 'Ask AI SEO Assistant',
    problem: 'Searching through Google guidelines or developer forums to solve a technical crawl block or optimize an index tag is confusing and slow.',
    problemPoints: [
      'Conflicting online advice regarding core algorithm updates.',
      'Struggling to write meta descriptions that stay within pixel limits.',
      'Difficulty mapping keyword lists into highly logical site structures.'
    ],
    solution: 'Our AI SEO Assistant is trained specifically on core search indexing rules, semantic tag structures, and local business parameters to answer your SEO questions and write code snippets instantly.',
    solutionPoints: [
      'Instant expert answers for on-page, off-page, and technical queries.',
      'Auto-generation of rich-snippet code blocks and metadata tags.',
      'Dynamic blog outline generators and content hierarchy templates.'
    ],
    features: [
      { title: 'Code Snippet Generator', desc: 'Get clean, copy-paste schema structures and redirect tags.' },
      { title: 'Meta Tags Builder', desc: 'Generate descriptions matching target keyword groups instantly.' },
      { title: 'Algorithm Explainer', desc: 'Demystify search crawler updates in simple, conversational terms.' }
    ],
    benefits: [
      { title: 'Instant Technical Clarity', desc: 'Resolve complex structural blocks without hiring expensive consultants.' },
      { title: 'Accelerate Content Production', desc: 'Draft full blog layouts, outline articles, and write headlines in seconds.' },
      { title: 'Make Confident Changes', desc: 'Validate your on-page changes against official, up-to-date crawler guidelines.' }
    ],
    howItWorks: [
      'Open our real-time interactive AI SEO Assistant from your sidebar.',
      'Type any technical issue, keyword group, or metadata requirement.',
      'Implement the copy-paste solutions and custom content instantly.'
    ],
    faqs: [
      { q: 'Is the AI SEO assistant updated with the latest algorithm updates?', a: 'Yes, the assistant is constantly updated with official search indexing guidelines and search engine guidelines.' },
      { q: 'Can it write full blog post structures?', a: 'Absolutely! It can outline posts, write intro paragraphs, and optimize keyword densities throughout.' }
    ]
  }
};

export const SEOContentPage = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const config = seoPagesConfig[pathname] || seoPagesConfig['/ai-seo-tool'];

  // Automatically scroll to top on path change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Inject JSON-LD FAQ Schema
  useEffect(() => {
    // Clean old script
    const existingScript = document.getElementById('dgf-faq-jsonld');
    if (existingScript) existingScript.remove();

    // Prepare JSON-LD
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": config.faqs.map(faq => ({
        "@type": "Question",
        "name": faq.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.a
        }
      }))
    };

    const script = document.createElement('script');
    script.id = 'dgf-faq-jsonld';
    script.type = 'application/ld+json';
    script.innerHTML = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.getElementById('dgf-faq-jsonld');
      if (scriptToRemove) scriptToRemove.remove();
    };
  }, [config]);

  return (
    <div className="bg-[#F5F4F2] min-h-screen text-text-main font-sans">
      <SEOHead 
        title={config.title}
        description={config.description}
        keywords="AI SEO, website audit, page speed, meta description, SEO tools, agency software"
        canonical={`https://dgfaiseo.com${pathname}`}
      />

      {/* Public Header bar for SEO pages */}
      <nav className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-soft-gray/30 z-40 px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-xl font-black text-[#1A8FFF] tracking-tight">DGF AI SEO</Link>
        <div className="flex items-center gap-6 text-sm font-semibold">
          <Link to="/pricing" className="text-text-sub hover:text-text-main transition">Pricing</Link>
          <Link to="/demo-presentation" className="text-text-sub hover:text-text-main transition">Demo Flow</Link>
          <Link to="/blog" className="text-text-sub hover:text-text-main transition">Blog</Link>
          <button 
            onClick={() => navigate('/login')} 
            className="bg-transparent text-text-main border border-soft-gray px-5 py-2.5 rounded-full hover:bg-[#F5F4F2] transition text-xs font-bold cursor-pointer"
          >
            Login
          </button>
          <button 
            onClick={() => navigate('/register')} 
            className="bg-[#1A8FFF] text-white px-5 py-2.5 rounded-full hover:bg-opacity-90 transition text-xs font-bold shadow-sm cursor-pointer"
          >
            Register
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12 space-y-20">
        
        {/* 1. HERO SECTION */}
        <header className="text-center space-y-6 py-8">
          <span className="bg-[#1A8FFF]/10 text-[#1A8FFF] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            SaaS Launch Suite
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-text-main leading-tight tracking-tight max-w-3xl mx-auto">
            {config.h1}
          </h1>
          <p className="text-lg md:text-xl text-text-sub max-w-2xl mx-auto leading-relaxed">
            {config.description}
          </p>
          <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={() => navigate('/register')}
              className="bg-[#1A8FFF] text-white px-8 py-4 rounded-2xl text-base font-bold hover:bg-opacity-90 transition shadow-md flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center active:scale-95"
            >
              {config.cta} <ArrowRight size={18} />
            </button>
            <button 
              onClick={() => navigate('/demo-presentation')}
              className="bg-white text-text-main border border-soft-gray px-8 py-4 rounded-2xl text-base font-bold hover:bg-[#F5F4F2] transition flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
            >
              Watch Video Demo
            </button>
          </div>
        </header>

        {/* 2. PROBLEM & SOLUTION BENTO GRID */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Problem */}
          <div className="bg-white rounded-[32px] p-8 border border-soft-gray/30 space-y-6 shadow-sm">
            <div className="w-12 h-12 bg-[#FF5B76]/10 rounded-2xl flex items-center justify-center text-[#FF5B76]">
              <ShieldAlert size={24} />
            </div>
            <h2 className="text-2xl font-bold">The Core Problem</h2>
            <p className="text-text-sub text-sm leading-relaxed">{config.problem}</p>
            <div className="space-y-3 pt-2">
              {config.problemPoints.map((pt, idx) => (
                <div key={idx} className="flex gap-2.5 text-xs text-text-sub">
                  <span className="text-[#FF5B76] font-bold mt-0.5">•</span>
                  <p>{pt}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Solution */}
          <div className="bg-[#1A8FFF]/5 rounded-[32px] p-8 border border-[#1A8FFF]/10 space-y-6 shadow-sm">
            <div className="w-12 h-12 bg-[#1A8FFF]/10 rounded-2xl flex items-center justify-center text-[#1A8FFF]">
              <CheckCircle2 size={24} />
            </div>
            <h2 className="text-2xl font-bold">The Smart Solution</h2>
            <p className="text-text-sub text-sm leading-relaxed">{config.solution}</p>
            <div className="space-y-3 pt-2">
              {config.solutionPoints.map((pt, idx) => (
                <div key={idx} className="flex gap-2.5 text-xs text-text-main font-semibold">
                  <Zap className="text-[#FFB545] shrink-0 mt-0.5" size={14} />
                  <p>{pt}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. CORE FEATURES */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold text-text-main">Powerful Built-In Features</h2>
            <p className="text-text-sub text-sm max-w-md mx-auto">Explore the deep automation features compiled under our premium SaaS design.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {config.features.map((feature, idx) => (
              <div key={idx} className="bg-white rounded-[24px] p-6 shadow-sm border border-soft-gray/30 space-y-3">
                <span className="text-xs bg-[#FFB545]/10 text-amber-600 px-3 py-1 rounded-full font-bold inline-block">
                  PRO FEATURE
                </span>
                <h3 className="text-lg font-bold text-text-main">{feature.title}</h3>
                <p className="text-text-sub text-xs leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. BUSINESS BENEFITS */}
        <section className="bg-white rounded-[32px] p-8 md:p-12 border border-soft-gray/30 space-y-8 shadow-sm">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold text-text-main">Why Businesses Choose DGF AI SEO</h2>
            <p className="text-text-sub text-sm">Tangible, real-world returns that scale your organic website growth.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
            {config.benefits.map((benefit, idx) => (
              <div key={idx} className="space-y-3">
                <div className="w-10 h-10 bg-[#35C759]/10 rounded-full flex items-center justify-center text-[#35C759]">
                  <CheckCircle2 size={20} />
                </div>
                <h4 className="text-base font-bold text-text-main">{benefit.title}</h4>
                <p className="text-text-sub text-xs leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section className="space-y-10">
          <h2 className="text-3xl font-extrabold text-text-main text-center">How It Works in 3 Simple Steps</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {config.howItWorks.map((step, idx) => (
              <div key={idx} className="relative bg-white rounded-[24px] p-6 shadow-sm border border-soft-gray/30 pt-10">
                <span className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#1A8FFF] text-white flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </span>
                <p className="text-text-main font-semibold text-sm leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. FAQ SECTION & SCHEMA */}
        <section className="bg-white rounded-[32px] p-8 border border-soft-gray/30 space-y-8 shadow-sm">
          <h2 className="text-2xl md:text-3xl font-extrabold text-text-main text-center flex items-center justify-center gap-2">
            <HelpCircle className="text-[#1A8FFF]" size={28} /> Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            {config.faqs.map((faq, idx) => (
              <div key={idx} className="border-b border-soft-gray pb-4 last:border-none space-y-2">
                <h4 className="text-base font-bold text-text-main">{faq.q}</h4>
                <p className="text-text-sub text-xs leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 7. CONVERSION CALL TO ACTION */}
        <section className="bg-[#1A8FFF] rounded-[32px] p-8 md:p-12 text-white text-center space-y-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full transform translate-x-10 -translate-y-10"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full transform -translate-x-10 translate-y-10"></div>
          
          <h2 className="text-3xl font-extrabold tracking-tight">Are You Ready to Dominate Search Engines?</h2>
          <p className="text-blue-100 text-sm max-w-md mx-auto">
            Onboard your domain today, run a full, deep technical sweep, and watch your ranking grow.
          </p>
          <button 
            onClick={() => navigate('/register')}
            className="bg-[#FFB545] text-text-main px-8 py-4 rounded-2xl text-base font-extrabold hover:bg-opacity-95 transition shadow-md inline-flex items-center gap-2 cursor-pointer"
          >
            {config.cta} <ArrowRight size={18} />
          </button>
        </section>

        {/* 8. ROBUST INTERNAL LINKING SYSTEM */}
        <footer className="border-t border-soft-gray pt-10 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-xs text-text-sub">
            <div className="space-y-3">
              <h5 className="font-bold text-text-main">SEO Solutions</h5>
              <ul className="space-y-2">
                <li><Link to="/ai-seo-tool" className="hover:text-[#1A8FFF] transition">AI SEO Tool</Link></li>
                <li><Link to="/one-click-seo-optimization" className="hover:text-[#1A8FFF] transition">One Click Optimization</Link></li>
                <li><Link to="/website-audit-tool" className="hover:text-[#1A8FFF] transition">Website Audit Tool</Link></li>
                <li><Link to="/ai-seo-assistant" className="hover:text-[#1A8FFF] transition">AI SEO Assistant</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h5 className="font-bold text-text-main">Advanced Tools</h5>
              <ul className="space-y-2">
                <li><Link to="/keyword-research-tool" className="hover:text-[#1A8FFF] transition">Keyword Research Tool</Link></li>
                <li><Link to="/competitor-analysis-tool" className="hover:text-[#1A8FFF] transition">Competitor Analysis Tool</Link></li>
                <li><Link to="/seo-report-generator" className="hover:text-[#1A8FFF] transition">SEO Report Generator</Link></li>
                <li><Link to="/white-label-seo-reports" className="hover:text-[#1A8FFF] transition">White Label Reports</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h5 className="font-bold text-text-main">Target Software</h5>
              <ul className="space-y-2">
                <li><Link to="/local-seo-software" className="hover:text-[#1A8FFF] transition">Local SEO Software</Link></li>
                <li><Link to="/seo-software-for-agencies" className="hover:text-[#1A8FFF] transition">SEO for Agencies</Link></li>
                <li><Link to="/pricing" className="hover:text-[#1A8FFF] transition">Pricing Plans</Link></li>
                <li><Link to="/demo-presentation" className="hover:text-[#1A8FFF] transition">Sales Demo Flow</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h5 className="font-bold text-text-main">DGF AI SEO Suite</h5>
              <p className="leading-relaxed">
                One-click automated SEO diagnostics, content rewriting, speed monitoring, and agency-ready report generation.
              </p>
            </div>
          </div>

          <div className="text-center text-xs text-text-sub border-t border-soft-gray/40 pt-6">
            © 2026 DGF AI SEO. Built to rank website portfolios instantly. All rights reserved.
          </div>
        </footer>

      </div>
    </div>
  );
};

export default SEOContentPage;
