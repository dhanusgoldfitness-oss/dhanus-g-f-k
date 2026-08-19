import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { blogArticles, BlogArticle } from '../../data/blogData';
import { SEOHead } from '../../components/SEOHead';
import { Search, Calendar, Clock, BookOpen, ArrowRight } from 'lucide-react';

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
    <div className={`bg-white rounded-[28px] p-8 shadow-sm border border-gray-100 ${className}`} {...props}>
        {children}
    </div>
);

const BlogList = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Filter categories
    const categories = ['All', 'Guides', 'AI SEO', 'Marketing', 'Agency', 'Local SEO'];

    const filteredArticles = blogArticles.filter(article => {
        const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              article.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              article.intro.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="bg-[#F5F4F2] min-h-screen text-text-main font-sans">
            <SEOHead 
                title="DGF AI SEO Blog - Website Optimization & Ranking Guides"
                description="Learn the best website audit tips, AI SEO tools, keyword research strategies, and report automation insights to boost search rankings."
                keywords="SEO Blog, website audit, page speed, meta description guide, agency reporting, local SEO India"
                canonical="https://dgfaiseo.com/blog"
            />

            {/* Header / Nav */}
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

            <div className="max-w-5xl mx-auto px-6 py-12 space-y-12">
                
                {/* Title */}
                <header className="text-center space-y-4">
                    <span className="bg-[#1A8FFF]/10 text-[#1A8FFF] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                        Industry Insights
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-text-main tracking-tight">
                        DGF AI SEO Blog
                    </h1>
                    <p className="text-[#7B7B7B] max-w-xl mx-auto text-sm md:text-base leading-relaxed">
                        Step-by-step optimization strategies, ranking workflows, and white-label automation guidelines built to rank website portfolios instantly.
                    </p>
                </header>

                {/* Filters Row */}
                <section className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white rounded-3xl p-4 shadow-sm border border-soft-gray/20">
                    {/* Search bar */}
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-sub" size={16} />
                        <input 
                            type="text"
                            placeholder="Search articles..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#F5F4F2] text-text-main pl-11 pr-4 py-2.5 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#1A8FFF]/50"
                        />
                    </div>

                    {/* Category tabs */}
                    <div className="flex flex-wrap gap-2 items-center justify-center">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                                    selectedCategory === cat 
                                    ? 'bg-[#1A8FFF] text-white shadow-sm' 
                                    : 'bg-[#EDEAE6]/60 text-text-sub hover:bg-[#EDEAE6] hover:text-text-main'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Articles Grid */}
                <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredArticles.length > 0 ? (
                        filteredArticles.map(article => (
                            <Card 
                                key={article.slug} 
                                className="hover:shadow-md hover:border-[#1A8FFF]/20 transition flex flex-col cursor-pointer active:scale-[0.99]"
                                onClick={() => navigate(`/blog/${article.slug}`)}
                            >
                                <div className="space-y-4 flex flex-col h-full">
                                    <div className="flex justify-between items-center text-[11px] text-[#7B7B7B] font-bold">
                                        <span className="bg-[#1A8FFF]/10 text-[#1A8FFF] px-2.5 py-1 rounded-full uppercase tracking-wider text-[10px]">
                                            {article.category}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <Clock size={12} />
                                            <span>{article.readingTime}</span>
                                        </div>
                                    </div>

                                    <h2 className="text-xl font-extrabold text-[#222222] hover:text-[#1A8FFF] transition leading-snug">
                                        {article.title}
                                    </h2>

                                    <p className="text-xs text-[#7B7B7B] leading-relaxed flex-grow">
                                        {article.shortDesc}
                                    </p>

                                    <div className="pt-4 border-t border-soft-gray/40 flex justify-between items-center text-xs">
                                        <span className="text-[#7B7B7B] font-medium">{article.publishedDate}</span>
                                        <span className="text-[#1A8FFF] font-bold inline-flex items-center gap-1">
                                            Read Article <ArrowRight size={14} />
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-2 text-center py-16 space-y-3">
                            <BookOpen className="mx-auto text-[#7B7B7B]" size={48} />
                            <p className="text-sm font-bold text-[#222222]">No articles found matching your query</p>
                            <p className="text-xs text-[#7B7B7B]">Try adjusting your search filters or selected category tab.</p>
                        </div>
                    )}
                </main>

                {/* Internal link footer card */}
                <section className="bg-white rounded-[32px] p-8 border border-soft-gray/30 text-center space-y-4 shadow-sm">
                    <h3 className="text-xl font-extrabold">Want to Optimize Your Domain Instantly?</h3>
                    <p className="text-[#7B7B7B] text-xs max-w-md mx-auto leading-relaxed">
                        Join hundreds of businesses that trust DGF AI SEO for instant code analysis, speed improvements, and reports.
                    </p>
                    <button 
                        onClick={() => navigate('/register')}
                        className="bg-[#1A8FFF] text-white px-6 py-3 rounded-full text-xs font-bold hover:bg-opacity-90 transition shadow-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                        Run Your Free SEO Audit <ArrowRight size={14} />
                    </button>
                </section>
            </div>
        </div>
    );
};

export default BlogList;
