import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { blogArticles, BlogArticle } from '../../data/blogData';
import { SEOHead } from '../../components/SEOHead';
import { 
  ArrowLeft, Clock, Calendar, User, ArrowRight, CheckCircle2, 
  HelpCircle, ChevronRight, MessageSquare, Share2, Sparkles 
} from 'lucide-react';

export const BlogDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [copiedLink, setCopiedLink] = useState(false);

  // Find the current article
  const article = blogArticles.find(a => a.slug === slug) || blogArticles[0];

  // Auto scroll to top on change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Inject Google FAQ schema on page load
  useEffect(() => {
    const existingScript = document.getElementById('dgf-blog-faq-jsonld');
    if (existingScript) existingScript.remove();

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": article.faqs.map(faq => ({
        "@type": "Question",
        "name": faq.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.a
        }
      }))
    };

    const script = document.createElement('script');
    script.id = 'dgf-blog-faq-jsonld';
    script.type = 'application/ld+json';
    script.innerHTML = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.getElementById('dgf-blog-faq-jsonld');
      if (scriptToRemove) scriptToRemove.remove();
    };
  }, [article]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Find related articles
  const relatedArticles = blogArticles.filter(a => 
    article.relatedSlugs.includes(a.slug) || 
    (a.category === article.category && a.slug !== article.slug)
  ).slice(0, 2);

  return (
    <div className="bg-[#F5F4F2] min-h-screen text-text-main font-sans">
      <SEOHead 
        title={article.seoTitle}
        description={article.metaDescription}
        keywords={`SEO Blog, ${article.category}, website audit guide, ranking guidelines`}
        canonical={`https://dgfaiseo.com/blog/${article.slug}`}
      />

      {/* Nav bar */}
      <nav className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-soft-gray/30 z-40 px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-xl font-black text-[#1A8FFF] tracking-tight">DGF AI SEO</Link>
        <div className="flex items-center gap-6 text-sm font-semibold">
          <Link to="/pricing" className="text-text-sub hover:text-text-main transition">Pricing</Link>
          <Link to="/demo-presentation" className="text-text-sub hover:text-text-main transition">Demo Flow</Link>
          <Link to="/blog" className="text-[#1A8FFF] transition">Blog</Link>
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

      <div className="max-w-4xl mx-auto px-6 py-12 space-y-12">
        {/* Back Link */}
        <button 
          onClick={() => navigate('/blog')}
          className="flex items-center gap-2 text-xs font-bold text-text-sub hover:text-[#1A8FFF] transition bg-white px-4 py-2.5 rounded-full shadow-sm border border-soft-gray/30 cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to Blog List
        </button>

        {/* Article Header Card */}
        <header className="bg-white rounded-[32px] p-8 border border-soft-gray/30 shadow-sm space-y-6">
          <div className="flex flex-wrap gap-3 items-center text-xs">
            <span className="bg-[#1A8FFF]/10 text-[#1A8FFF] px-3 py-1 rounded-full font-bold uppercase tracking-wider text-[10px]">
              {article.category}
            </span>
            <div className="flex items-center gap-1.5 text-text-sub">
              <Calendar size={13} />
              <span>{article.publishedDate}</span>
            </div>
            <div className="flex items-center gap-1.5 text-text-sub">
              <Clock size={13} />
              <span>{article.readingTime}</span>
            </div>
            <div className="flex items-center gap-1.5 text-text-sub">
              <User size={13} />
              <span>{article.author}</span>
            </div>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-[#222222] leading-tight tracking-tight">
            {article.title}
          </h1>

          <p className="text-sm md:text-base text-text-sub leading-relaxed italic border-l-4 border-[#1A8FFF] pl-4 bg-[#F5F4F2]/50 py-3 rounded-r-xl">
            {article.intro}
          </p>

          <div className="flex justify-between items-center pt-2">
            <div className="text-xs text-text-sub flex items-center gap-2">
              <Sparkles className="text-[#FFB545]" size={14} />
              <span>Verified DGF SEO Guidelines 2026</span>
            </div>
            <button 
              onClick={handleShare}
              className="text-xs font-bold text-text-sub hover:text-text-main flex items-center gap-1.5 cursor-pointer bg-[#F5F4F2] px-3 py-2 rounded-xl transition"
            >
              <Share2 size={13} /> {copiedLink ? 'Link Copied!' : 'Share'}
            </button>
          </div>
        </header>

        {/* Content Sections */}
        <main className="space-y-10">
          {article.sections.map((sec, idx) => (
            <section key={idx} className="bg-white rounded-[24px] p-8 border border-soft-gray/30 shadow-sm space-y-4">
              <h2 className="text-xl md:text-2xl font-extrabold text-[#222222] tracking-tight">
                {sec.title}
              </h2>
              <p className="text-xs md:text-sm text-text-sub leading-relaxed">
                {sec.desc}
              </p>
            </section>
          ))}
        </main>

        {/* Practical Tips Bento Card */}
        <section className="bg-gradient-to-br from-white to-[#EDEAE6]/30 rounded-[32px] p-8 border border-soft-gray/40 shadow-sm space-y-6">
          <h3 className="text-lg md:text-xl font-bold text-[#222222] flex items-center gap-2">
            <CheckCircle2 className="text-[#35C759]" size={22} /> Actionable Practical Tips
          </h3>
          <ul className="space-y-4">
            {article.practicalTips.map((tip, idx) => (
              <li key={idx} className="flex gap-3 text-xs md:text-sm text-text-sub">
                <span className="w-5 h-5 rounded-full bg-[#35C759]/10 text-[#35C759] flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  ✓
                </span>
                <p className="leading-relaxed">{tip}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Interactive FAQ list */}
        <section className="bg-white rounded-[32px] p-8 border border-soft-gray/30 shadow-sm space-y-6">
          <h3 className="text-lg md:text-xl font-bold text-[#222222] flex items-center gap-2">
            <HelpCircle className="text-[#1A8FFF]" size={22} /> Article FAQ
          </h3>
          <div className="space-y-6">
            {article.faqs.map((faq, idx) => (
              <div key={idx} className="border-b border-soft-gray/40 pb-4 last:border-none space-y-2">
                <h4 className="text-xs md:text-sm font-bold text-[#222222]">{faq.q}</h4>
                <p className="text-[11px] md:text-xs text-[#7B7B7B] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-[#1A8FFF] rounded-[32px] p-8 md:p-12 text-white text-center space-y-6 shadow-md relative overflow-hidden">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Test Your Domain Against Core Crawler Signals</h2>
          <p className="text-blue-100 text-xs md:text-sm max-w-md mx-auto leading-relaxed">
            Create an active campaign project, run our high-frequency website audit scanner, and get copy-paste AI code fixes today.
          </p>
          <button 
            onClick={() => navigate('/register')}
            className="bg-[#FFB545] text-text-main px-8 py-3.5 rounded-2xl text-xs md:text-sm font-extrabold hover:bg-opacity-95 transition shadow-sm inline-flex items-center gap-2 cursor-pointer active:scale-95"
          >
            Run Your Free Audit Scanner <ArrowRight size={14} />
          </button>
        </section>

        {/* Related Articles Row */}
        {relatedArticles.length > 0 && (
          <section className="space-y-6">
            <h3 className="text-lg font-bold text-text-main">Related Reading</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedArticles.map(rel => (
                <div 
                  key={rel.slug} 
                  className="bg-white rounded-[24px] p-6 border border-soft-gray/30 shadow-sm space-y-3 cursor-pointer hover:border-[#1A8FFF]/30 hover:shadow-md transition active:scale-[0.99]"
                  onClick={() => navigate(`/blog/${rel.slug}`)}
                >
                  <span className="text-[10px] bg-[#EDEAE6] px-2 py-0.5 rounded text-[#7B7B7B] font-bold uppercase tracking-wider">
                    {rel.category}
                  </span>
                  <h4 className="text-sm font-extrabold text-[#222222] hover:text-[#1A8FFF] transition leading-snug">
                    {rel.title}
                  </h4>
                  <p className="text-[11px] text-[#7B7B7B] leading-relaxed line-clamp-2">
                    {rel.shortDesc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default BlogDetail;
