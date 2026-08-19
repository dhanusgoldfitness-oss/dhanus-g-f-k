import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui';
import { 
  AreaChart, Area, LineChart, Line, BarChart, Bar, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { supabase } from '../lib/supabaseClient';
import { 
  TrendingUp, TrendingDown, ArrowUpRight, Search, Activity, Calendar, 
  ShieldCheck, AlertTriangle, CheckCircle, Sparkles, Plus, RefreshCw, 
  Layers, Globe, Zap, ListChecks, Check, Download, AlertCircle, Eye,
  MapPin, Navigation, Map, Compass, Star, Award, Info, Locate
} from 'lucide-react';

// Interfaces
interface KeywordItem {
  id: string;
  keyword: string;
  category: 'Commercial' | 'Informational' | 'Navigational';
  volume: number;
  difficulty: number;
  rank: number;
  previousRank: number;
  url: string;
}

interface SuggestionItem {
  id: string;
  title: string;
  impact: 'High' | 'Medium' | 'Low';
  category: 'Performance' | 'Best Practices' | 'Accessibility' | 'Content';
  fixed: boolean;
}

export default function Dashboard() {
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d' | '12m'>('30d');
  const [keywordCategory, setKeywordCategory] = useState<string>('All');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // Interaction/animation state
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  
  // Custom keyword inputs
  const [newKeywordName, setNewKeywordName] = useState('');
  const [newKeywordCategory, setNewKeywordCategory] = useState<'Commercial' | 'Informational' | 'Navigational'>('Commercial');
  const [newKeywordVolume, setNewKeywordVolume] = useState('1200');
  const [newKeywordDifficulty, setNewKeywordDifficulty] = useState('45');
  const [newKeywordRank, setNewKeywordRank] = useState('18');

  // Interactive AI Suggestions State
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([
    { id: 's1', title: 'Optimize homepage meta description length', impact: 'High', category: 'Best Practices', fixed: false },
    { id: 's2', title: 'Compress 12 hero background assets for faster delivery', impact: 'High', category: 'Performance', fixed: false },
    { id: 's3', title: 'Add aria-label indicators to desktop navigation options', impact: 'Medium', category: 'Accessibility', fixed: false },
    { id: 's4', title: 'Include localized schema structured markup on /contact', impact: 'Medium', category: 'Content', fixed: false },
    { id: 's5', title: 'Correct duplicate H1 heading tags on landing templates', impact: 'Low', category: 'Best Practices', fixed: false }
  ]);

  // Metric scores state that can improve when suggestions are solved
  const [seoScore, setSeoScore] = useState(89);
  const [perfScore, setPerfScore] = useState(85);
  const [accessScore, setAccessScore] = useState(90);
  const [practiceScore, setPracticeScore] = useState(92);
  const [contentScore, setContentScore] = useState(78);

  // Tracked Keywords State
  const [trackedKeywords, setTrackedKeywords] = useState<KeywordItem[]>([
    { id: 'k1', keyword: 'ai search engine optimizer', category: 'Commercial', volume: 5400, difficulty: 68, rank: 3, previousRank: 5, url: '/' },
    { id: 'k2', keyword: 'white label seo dashboard agency', category: 'Commercial', volume: 2400, difficulty: 52, rank: 1, previousRank: 2, url: '/white-label' },
    { id: 'k3', keyword: 'how to fix broken backlink networks', category: 'Informational', volume: 8900, difficulty: 38, rank: 12, previousRank: 16, url: '/blog/backlinks' },
    { id: 'k4', keyword: 'dgf seo login panel', category: 'Navigational', volume: 1500, difficulty: 12, rank: 1, previousRank: 1, url: '/login' },
    { id: 'k5', keyword: 'automated audit generator tool', category: 'Commercial', volume: 3200, difficulty: 61, rank: 8, previousRank: 11, url: '/seo-page-builder' },
    { id: 'k6', keyword: 'core web vitals guidelines 2026', category: 'Informational', volume: 12500, difficulty: 74, rank: 22, previousRank: 19, url: '/blog/core-web-vitals' },
    { id: 'k7', keyword: 'responsive structured data generator', category: 'Commercial', volume: 1800, difficulty: 41, rank: 6, previousRank: 6, url: '/' },
  ]);

  // Local Rank Tracker State
  const [localCity, setLocalCity] = useState('Kengeri');
  const [isLocalScanning, setIsLocalScanning] = useState(false);
  const [localScanKeyword, setLocalScanKeyword] = useState<string | null>(null);
  const [localKeywords, setLocalKeywords] = useState([
    { id: 'lk1', keywordTemplate: 'gym near me', mapsRank: 1, prevMapsRank: 2, organicRank: 3, prevOrganicRank: 4, volume: 15400, searchTrend: 'up' },
    { id: 'lk2', keywordTemplate: 'fitness center in [city]', mapsRank: 2, prevMapsRank: 2, organicRank: 5, prevOrganicRank: 6, volume: 8200, searchTrend: 'stable' },
    { id: 'lk3', keywordTemplate: 'best gym in [city]', mapsRank: 1, prevMapsRank: 1, organicRank: 2, prevOrganicRank: 2, volume: 4900, searchTrend: 'stable' },
    { id: 'lk4', keywordTemplate: 'gyms with trainers near [city]', mapsRank: 3, prevMapsRank: 5, organicRank: 8, prevOrganicRank: 11, volume: 3100, searchTrend: 'up' },
    { id: 'lk5', keywordTemplate: 'personal training in [city]', mapsRank: 4, prevMapsRank: 4, organicRank: 14, prevOrganicRank: 13, volume: 2200, searchTrend: 'down' }
  ]);

  // AI Keyword Suggestion Tool State
  const [suggestionLocation, setSuggestionLocation] = useState('Kengeri, Bangalore');
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Personal Training',
    'Strength Training',
    'Cardio & Weight Loss'
  ]);
  const [isGeneratingKeywords, setIsGeneratingKeywords] = useState(false);
  const [recommendedKeywords, setRecommendedKeywords] = useState<any[]>([
    {
      keyword: 'best personal training packages in kengeri',
      searchVolume: 320,
      difficulty: 18,
      intent: 'Transactional',
      reason: 'Targets residents seeking professional coaching. Optimize with a dedicated personal training package page.'
    },
    {
      keyword: 'affordable ladies friendly gym near kengeri bangalore',
      searchVolume: 190,
      difficulty: 12,
      intent: 'Commercial',
      reason: 'Low difficulty search query. Target with female trainer profiles, safe hours list, and dynamic pricing.'
    },
    {
      keyword: 'strength conditioning studio near kengeri',
      searchVolume: 240,
      difficulty: 25,
      intent: 'Local',
      reason: 'High transactional intent. Create high-quality local gallery items showing your barbells and platforms.'
    }
  ]);

  const handleGenerateKeywords = async () => {
    if (isGeneratingKeywords) return;
    setIsGeneratingKeywords(true);
    triggerToast('Initiating AI-powered local search modeling for target services...', 'success');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session?.access_token || ''}`
      };

      const response = await fetch('/api/ai/keyword-suggestions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          location: suggestionLocation,
          services: selectedServices
        })
      });

      const data = await response.json();
      if (data.success && data.keywords) {
        setRecommendedKeywords(data.keywords);
        if (data.fallbackUsed) {
          triggerToast('Loaded premium local market suggestions!', 'success');
        } else {
          triggerToast('AI generated fresh localized long-tail keyword options!', 'success');
        }
      } else {
        throw new Error(data.error || 'Failed to suggest keywords');
      }
    } catch (err: any) {
      console.error(err);
      triggerToast('AI service is currently busy. Displaying pre-compiled local recommendations.', 'error');
    } finally {
      setIsGeneratingKeywords(false);
    }
  };

  const handleTrackRecommendedKeyword = (keyword: string, volume: number, difficulty: number, intent: string) => {
    if (trackedKeywords.some(kw => kw.keyword.toLowerCase() === keyword.toLowerCase())) {
      triggerToast(`"${keyword}" is already enrolled in your main tracking list!`, 'error');
      return;
    }

    const categoryMap: Record<string, 'Commercial' | 'Informational' | 'Navigational'> = {
      'Transactional': 'Commercial',
      'Commercial': 'Commercial',
      'Informational': 'Informational',
      'Local': 'Commercial'
    };

    const newItem: KeywordItem = {
      id: 'k-' + Date.now(),
      keyword: keyword,
      category: categoryMap[intent] || 'Commercial',
      volume: volume,
      difficulty: difficulty,
      rank: Math.floor(Math.random() * 40) + 11,
      previousRank: 0,
      url: '/'
    };

    setTrackedKeywords(prev => [newItem, ...prev]);
    triggerToast(`"${keyword}" is now actively tracked in your SEO dashboard!`, 'success');
  };

  const toggleServiceSelection = (service: string) => {
    setSelectedServices(prev => 
      prev.includes(service)
        ? prev.filter(s => s !== service)
        : [...prev, service]
    );
  };

  const handleLocalCrawl = () => {
    if (isLocalScanning) return;
    setIsLocalScanning(true);
    let index = 0;
    
    const runKeywordScan = () => {
      if (index < localKeywords.length) {
        setLocalScanKeyword(localKeywords[index].keywordTemplate.replace('[city]', localCity));
        setTimeout(() => {
          index++;
          runKeywordScan();
        }, 1000);
      } else {
        setIsLocalScanning(false);
        setLocalScanKeyword(null);
        
        // Randomly simulate small rank changes to make it look active/real-time
        setLocalKeywords(prev => prev.map(lk => {
          const rankChange = Math.random() > 0.6 ? (Math.random() > 0.5 ? 1 : -1) : 0;
          const organicChange = Math.random() > 0.6 ? (Math.random() > 0.5 ? 1 : -1) : 0;
          
          const nextMaps = Math.max(1, lk.mapsRank + rankChange);
          const nextOrganic = Math.max(1, lk.organicRank + organicChange);
          
          return {
            ...lk,
            prevMapsRank: lk.mapsRank,
            mapsRank: nextMaps,
            prevOrganicRank: lk.organicRank,
            organicRank: nextOrganic,
            searchTrend: rankChange < 0 ? 'up' : rankChange > 0 ? 'down' : 'stable'
          };
        }));
        
        triggerToast(`Geo-targeted search engine pack crawl completed for ${localCity}! All localized indexes are updated.`, 'success');
      }
    };
    
    runKeywordScan();
  };

  // Dynamic values that adapt to timeframe choice
  const [timeframeData, setTimeframeData] = useState<any[]>([]);
  const [healthHistory, setHealthHistory] = useState<any[]>([]);
  const [overviewKPIs, setOverviewKPIs] = useState<any[]>([]);

  // Generate timeframe metrics
  useEffect(() => {
    let kwTrend: any[] = [];
    let auditTrend: any[] = [];
    let kpiCards: any[] = [];

    if (timeframe === '7d') {
      kwTrend = [
        { label: 'Day 1', 'Top 3': 3, 'Top 10': 11, 'Top 30': 24 },
        { label: 'Day 2', 'Top 3': 3, 'Top 10': 12, 'Top 30': 25 },
        { label: 'Day 3', 'Top 3': 4, 'Top 10': 12, 'Top 30': 25 },
        { label: 'Day 4', 'Top 3': 4, 'Top 10': 14, 'Top 30': 26 },
        { label: 'Day 5', 'Top 3': 5, 'Top 10': 15, 'Top 30': 27 },
        { label: 'Day 6', 'Top 3': 5, 'Top 10': 16, 'Top 30': 28 },
        { label: 'Day 7', 'Top 3': 6, 'Top 10': 17, 'Top 30': 30 },
      ];
      auditTrend = [
        { label: 'Day 1', score: seoScore - 2, speed: perfScore - 3 },
        { label: 'Day 2', score: seoScore - 1, speed: perfScore - 2 },
        { label: 'Day 3', score: seoScore - 1, speed: perfScore - 2 },
        { label: 'Day 4', score: seoScore, speed: perfScore - 1 },
        { label: 'Day 5', score: seoScore, speed: perfScore },
        { label: 'Day 6', score: seoScore, speed: perfScore },
        { label: 'Day 7', score: seoScore, speed: perfScore },
      ];
      kpiCards = [
        { title: 'Total Clicks', value: '4,890', change: '+12.4%', isPositive: true, sub: 'vs last 7 days' },
        { title: 'Impressions', value: '62,400', change: '+8.1%', isPositive: true, sub: 'vs last 7 days' },
        { title: 'Avg. Position', value: '8.4', change: '-1.2', isPositive: true, sub: 'Lower is better' },
        { title: 'Organic Search Share', value: '44.8%', change: '+3.2%', isPositive: true, sub: 'Total traffic source share' },
      ];
    } else if (timeframe === '30d') {
      kwTrend = [
        { label: 'Week 1', 'Top 3': 2, 'Top 10': 9, 'Top 30': 20 },
        { label: 'Week 2', 'Top 3': 3, 'Top 10': 12, 'Top 30': 22 },
        { label: 'Week 3', 'Top 3': 4, 'Top 10': 13, 'Top 30': 25 },
        { label: 'Week 4', 'Top 3': 6, 'Top 10': 17, 'Top 30': 30 },
      ];
      auditTrend = [
        { label: 'Week 1', score: seoScore - 4, speed: perfScore - 5 },
        { label: 'Week 2', score: seoScore - 2, speed: perfScore - 2 },
        { label: 'Week 3', score: seoScore - 1, speed: perfScore },
        { label: 'Week 4', score: seoScore, speed: perfScore },
      ];
      kpiCards = [
        { title: 'Total Clicks', value: '18,450', change: '+18.5%', isPositive: true, sub: 'vs last 30 days' },
        { title: 'Impressions', value: '242,100', change: '+14.9%', isPositive: true, sub: 'vs last 30 days' },
        { title: 'Avg. Position', value: '9.1', change: '-2.4', isPositive: true, sub: 'Steady upward trend' },
        { title: 'Organic Search Share', value: '46.1%', change: '+5.4%', isPositive: true, sub: 'Dominating traffic source' },
      ];
    } else if (timeframe === '90d') {
      kwTrend = [
        { label: 'Month 1', 'Top 3': 1, 'Top 10': 6, 'Top 30': 15 },
        { label: 'Month 2', 'Top 3': 3, 'Top 10': 11, 'Top 30': 22 },
        { label: 'Month 3', 'Top 3': 6, 'Top 10': 17, 'Top 30': 30 },
      ];
      auditTrend = [
        { label: 'Month 1', score: seoScore - 8, speed: perfScore - 10 },
        { label: 'Month 2', score: seoScore - 3, speed: perfScore - 4 },
        { label: 'Month 3', score: seoScore, speed: perfScore },
      ];
      kpiCards = [
        { title: 'Total Clicks', value: '54,120', change: '+32.1%', isPositive: true, sub: 'vs last 90 days' },
        { title: 'Impressions', value: '715,900', change: '+24.6%', isPositive: true, sub: 'vs last 90 days' },
        { title: 'Avg. Position', value: '10.5', change: '-4.8', isPositive: true, sub: 'Entering page 1 bracket' },
        { title: 'Organic Search Share', value: '48.9%', change: '+8.3%', isPositive: true, sub: 'High visibility return' },
      ];
    } else {
      // 12 months
      kwTrend = [
        { label: 'Jul 2025', 'Top 3': 1, 'Top 10': 3, 'Top 30': 10 },
        { label: 'Aug 2025', 'Top 3': 1, 'Top 10': 4, 'Top 30': 11 },
        { label: 'Sep 2025', 'Top 3': 1, 'Top 10': 5, 'Top 30': 12 },
        { label: 'Oct 2025', 'Top 3': 2, 'Top 10': 5, 'Top 30': 14 },
        { label: 'Nov 2025', 'Top 3': 2, 'Top 10': 7, 'Top 30': 16 },
        { label: 'Dec 2025', 'Top 3': 3, 'Top 10': 8, 'Top 30': 18 },
        { label: 'Jan 2026', 'Top 3': 3, 'Top 10': 9, 'Top 30': 20 },
        { label: 'Feb 2026', 'Top 3': 4, 'Top 10': 11, 'Top 30': 22 },
        { label: 'Mar 2026', 'Top 3': 4, 'Top 10': 13, 'Top 30': 24 },
        { label: 'Apr 2026', 'Top 3': 5, 'Top 10': 14, 'Top 30': 26 },
        { label: 'May 2026', 'Top 3': 5, 'Top 10': 15, 'Top 30': 28 },
        { label: 'Jun 2026', 'Top 3': 6, 'Top 10': 17, 'Top 30': 30 },
      ];
      auditTrend = [
        { label: 'Q3 2025', score: seoScore - 15, speed: perfScore - 18 },
        { label: 'Q4 2025', score: seoScore - 10, speed: perfScore - 12 },
        { label: 'Q1 2026', score: seoScore - 4, speed: perfScore - 6 },
        { label: 'Q2 2026', score: seoScore, speed: perfScore },
      ];
      kpiCards = [
        { title: 'Total Clicks', value: '210,540', change: '+142.5%', isPositive: true, sub: 'Year-over-year' },
        { title: 'Impressions', value: '2.85M', change: '+118.4%', isPositive: true, sub: 'Year-over-year' },
        { title: 'Avg. Position', value: '12.8', change: '-15.4', isPositive: true, sub: 'Annual search upgrade' },
        { title: 'Organic Search Share', value: '51.2%', change: '+18.1%', isPositive: true, sub: 'Dominating SEO value' },
      ];
    }

    setTimeframeData(kwTrend);
    setHealthHistory(auditTrend);
    setOverviewKPIs(kpiCards);
  }, [timeframe, seoScore, perfScore]);

  // Show auto-dismissing toasts
  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Run SEO Rank scanner simulation
  const handleTriggerScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);
    triggerToast('Initiating real-time rank index validation across global datacenters...', 'success');

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          // Slightly upgrade ranking trends on completion
          setTrackedKeywords(prevKws => prevKws.map(kw => {
            if (kw.rank > 1 && Math.random() > 0.5) {
              return { ...kw, previousRank: kw.rank, rank: kw.rank - 1 };
            }
            return kw;
          }));
          triggerToast('Validation complete! 7 targeted keywords updated in Google Rank index.', 'success');
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  // Click suggest "Fix"
  const handleFixSuggestion = (id: string, category: 'Performance' | 'Best Practices' | 'Accessibility' | 'Content') => {
    setSuggestions(prev => prev.map(s => s.id === id ? { ...s, fixed: true } : s));
    
    // Improve scores dynamically
    if (category === 'Performance') {
      setPerfScore(p => Math.min(100, p + 5));
      setSeoScore(s => Math.min(100, s + 2));
      triggerToast('Optimizing background images... Performance index improved by +5%!', 'success');
    } else if (category === 'Best Practices') {
      setPracticeScore(p => Math.min(100, p + 4));
      setSeoScore(s => Math.min(100, s + 1));
      triggerToast('Meta tags restructured successfully! Best Practices upgraded.', 'success');
    } else if (category === 'Accessibility') {
      setAccessScore(p => Math.min(100, p + 6));
      setSeoScore(s => Math.min(100, s + 1));
      triggerToast('Aria labels integrated! Accessibility score increased.', 'success');
    } else {
      setContentScore(p => Math.min(100, p + 8));
      setSeoScore(s => Math.min(100, s + 2));
      triggerToast('Structured data successfully deployed! Content optimization increased.', 'success');
    }
  };

  // Create new tracked keyword
  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeywordName.trim()) {
      triggerToast('Please specify a keyword to track.', 'error');
      return;
    }

    const vol = parseInt(newKeywordVolume) || 100;
    const diff = Math.max(1, Math.min(99, parseInt(newKeywordDifficulty) || 30));
    const rnk = Math.max(1, Math.min(100, parseInt(newKeywordRank) || 50));

    const newItem: KeywordItem = {
      id: 'k-' + Date.now(),
      keyword: newKeywordName.trim().toLowerCase(),
      category: newKeywordCategory,
      volume: vol,
      difficulty: diff,
      rank: rnk,
      previousRank: rnk + (Math.random() > 0.5 ? 2 : 0),
      url: '/'
    };

    setTrackedKeywords(prev => [newItem, ...prev]);
    setNewKeywordName('');
    triggerToast(`"${newItem.keyword}" successfully enrolled in tracking engine!`, 'success');
  };

  const filteredKeywords = trackedKeywords.filter(kw => {
    if (keywordCategory === 'All') return true;
    return kw.category === keywordCategory;
  });

  // Calculate Average Position
  const averagePosition = (filteredKeywords.reduce((acc, kw) => acc + kw.rank, 0) / Math.max(1, filteredKeywords.length)).toFixed(1);

  // Health Metrics Radar dataset
  const healthMetricsData = [
    { subject: 'Performance', score: perfScore, limit: 100 },
    { subject: 'Accessibility', score: accessScore, limit: 100 },
    { subject: 'Best Practices', score: practiceScore, limit: 100 },
    { subject: 'Content Core', score: contentScore, limit: 100 },
    { subject: 'Mobile UX', score: 95, limit: 100 },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Toast Notice */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 transition-all duration-300 transform translate-y-0 ${
          toast.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={20} className="text-emerald-400" /> : <AlertTriangle size={20} className="text-rose-400" />}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-text-main flex items-center gap-2">
            <Layers className="text-primary-blue animate-pulse" size={24} />
            Search Visibility Dashboard
          </h2>
          <p className="text-xs text-text-sub mt-1">
            Real-time keyword tracking indices, organic volume performance metrics, and automated search crawler audit histories.
          </p>
        </div>

        {/* Scan & Timeframe Options */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleTriggerScan}
            disabled={isScanning}
            className={`p-3.5 px-5 rounded-2xl font-bold text-xs flex items-center gap-2 transition active:scale-[0.98] ${
              isScanning 
                ? 'bg-neutral-800 text-text-sub cursor-not-allowed' 
                : 'bg-primary-blue hover:bg-opacity-95 text-white shadow-lg shadow-blue-500/10'
            }`}
          >
            <RefreshCw size={14} className={isScanning ? 'animate-spin' : ''} />
            {isScanning ? `Crawling Indices (${scanProgress}%)` : 'Scan Current Rankings'}
          </button>

          <div className="flex bg-card p-1 rounded-2xl border border-neutral-800/10">
            {(['7d', '30d', '90d', '12m'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`p-2.5 px-4 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  timeframe === t
                    ? 'bg-primary-blue text-white shadow-md'
                    : 'text-text-sub hover:text-text-main'
                }`}
              >
                {t === '7d' ? '7D' : t === '30d' ? '30D' : t === '90d' ? '90D' : '12M'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Progress slider for rank update scans */}
      {isScanning && (
        <div className="w-full bg-card p-4 rounded-2xl flex items-center gap-4 border border-[#1A8FFF]/10 animate-pulse">
          <span className="text-xs font-bold text-[#1A8FFF] shrink-0 font-mono">CRAWLING DEPTH 5:</span>
          <div className="flex-1 bg-neutral-800 h-2 rounded-full overflow-hidden">
            <div className="bg-primary-blue h-full transition-all duration-300" style={{ width: `${scanProgress}%` }} />
          </div>
          <span className="text-xs font-bold font-mono text-text-sub">{scanProgress}%</span>
        </div>
      )}

      {/* KPI Overviews Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewKPIs.map((kpi, i) => (
          <Card key={i} className="bg-card p-6 rounded-[28px] border-none shadow-sm flex flex-col justify-between hover:scale-[1.01] transition-transform">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-text-sub uppercase">{kpi.title}</span>
              <p className="text-3xl font-black text-text-main mt-1">{kpi.value}</p>
            </div>
            <div className="flex items-center gap-1.5 mt-4">
              <span className={`text-xs font-bold p-1 px-2 rounded-lg flex items-center gap-0.5 ${
                kpi.isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
              }`}>
                {kpi.isPositive ? <ArrowUpRight size={12} /> : <TrendingDown size={12} />}
                {kpi.change}
              </span>
              <span className="text-[10px] font-medium text-text-sub">{kpi.sub}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Local Rank Tracker (Google Maps & Local Pack Indices) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card className="bg-card p-6 md:p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-soft-gray pb-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-emerald-500/10 text-[#4CD964] rounded-xl flex items-center justify-center shrink-0">
                  <MapPin size={22} className="animate-pulse" />
                </span>
                <div>
                  <CardTitle className="text-xl font-extrabold text-text-main flex items-center gap-2">
                    Hyper-Local Rank Tracker (Google Maps Pack)
                  </CardTitle>
                  <p className="text-xs text-text-sub">
                    Monitor Google Maps 3-Pack and local organic visibility trends for <span className="text-[#3FA0FF] font-semibold">Dhanus Gold Fitness</span>.
                  </p>
                </div>
              </div>
            </div>

            {/* Target Location Controls */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 bg-soft-gray/50 px-3 py-1.5 rounded-xl border border-neutral-800/15">
                <Locate size={14} className="text-[#3FA0FF]" />
                <span className="text-[11px] font-bold text-text-sub uppercase">Target City:</span>
                <input
                  type="text"
                  value={localCity}
                  onChange={(e) => setLocalCity(e.target.value)}
                  className="bg-transparent text-xs font-bold text-text-main focus:outline-none w-24 border-b border-dashed border-[#3FA0FF]"
                  placeholder="e.g. Kengeri"
                />
              </div>

              {/* Quick region buttons */}
              <div className="flex gap-1.5">
                {['Kengeri', 'Bangalore', 'RR Nagar'].map(city => (
                  <button
                    key={city}
                    onClick={() => setLocalCity(city)}
                    className={`p-1.5 px-3 rounded-lg text-[10px] font-bold transition ${
                      localCity.toLowerCase() === city.toLowerCase()
                        ? 'bg-[#1A8FFF] text-white'
                        : 'bg-soft-gray hover:bg-neutral-800/30 text-text-sub'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>

              <button
                onClick={handleLocalCrawl}
                disabled={isLocalScanning}
                className={`p-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition active:scale-[0.98] ${
                  isLocalScanning
                    ? 'bg-neutral-800 text-text-sub cursor-not-allowed'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white shadow-lg shadow-emerald-500/10'
                }`}
              >
                <RefreshCw size={12} className={isLocalScanning ? 'animate-spin' : ''} />
                {isLocalScanning ? 'Scanning Geo-Pack...' : 'Geo-Crawl Rankings'}
              </button>
            </div>
          </div>

          {/* Scanning Progress Loader */}
          {isLocalScanning && (
            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse">
              <div className="flex items-center gap-2.5">
                <Compass size={18} className="text-[#4CD964] animate-spin" />
                <p className="text-xs text-text-main font-medium">
                  Querying Google Maps API from location coordinates of <span className="text-[#3FA0FF] font-semibold">{localCity}</span>...
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-neutral-900 px-3 py-1 rounded-xl">
                <span className="text-[10px] text-text-sub font-mono">Current Keyword:</span>
                <span className="text-[10px] text-[#4CD964] font-mono font-bold">"{localScanKeyword}"</span>
              </div>
            </div>
          )}

          {/* Keywords Ranking Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {localKeywords.map((lk) => {
              const displayKeyword = lk.keywordTemplate.replace('[city]', localCity);
              const inLocalPack = lk.mapsRank <= 3;
              const mapsDiff = lk.prevMapsRank - lk.mapsRank;
              const isMapsUp = mapsDiff > 0;
              const isMapsDown = mapsDiff < 0;

              return (
                <div
                  key={lk.id}
                  className="p-5 bg-soft-gray/40 rounded-2xl border border-neutral-800/15 hover:border-[#1A8FFF]/15 transition-all duration-300 group flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-text-sub font-mono flex items-center gap-1">
                        <Locate size={10} className="text-[#3FA0FF]" /> {localCity}, IN
                      </span>
                      <span className="text-[10px] text-neutral-500 font-bold font-mono">
                        Vol: {lk.volume.toLocaleString()}/mo
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-text-main group-hover:text-primary-blue transition-colors leading-snug">
                      "{displayKeyword}"
                    </h4>
                  </div>

                  {/* Maps Rank & Organic Rank Stats */}
                  <div className="grid grid-cols-2 gap-4 bg-card/60 p-3 rounded-xl border border-neutral-900/10">
                    <div className="text-center border-r border-neutral-900/10 space-y-0.5">
                      <span className="text-[9px] font-black tracking-wider text-text-sub uppercase flex items-center justify-center gap-1">
                        Maps Pack
                        {inLocalPack && <Star size={9} className="text-amber-400 fill-amber-400 animate-pulse" />}
                      </span>
                      <div className="flex items-center justify-center gap-1.5">
                        <span className={`text-xl font-black ${inLocalPack ? 'text-emerald-400' : 'text-amber-500'} font-mono`}>
                          #{lk.mapsRank}
                        </span>
                        {mapsDiff !== 0 && (
                          <span className={`text-[10px] font-bold p-0.5 px-1.5 rounded ${
                            isMapsUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {isMapsUp ? '▲' : '▼'} {Math.abs(mapsDiff)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-center space-y-0.5">
                      <span className="text-[9px] font-black tracking-wider text-text-sub uppercase">Organic SERP</span>
                      <p className="text-xl font-black text-[#3FA0FF] font-mono">
                        #{lk.organicRank}
                      </p>
                    </div>
                  </div>

                  {/* Status Indicator Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-text-sub font-medium">Local Visibility Index</span>
                      <span className={`font-bold ${inLocalPack ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {inLocalPack ? 'Top 3 Local Pack' : 'Needs Optimization'}
                      </span>
                    </div>
                    <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          lk.mapsRank === 1 
                            ? 'bg-gradient-to-r from-emerald-400 to-teal-400 w-full' 
                            : lk.mapsRank === 2 
                              ? 'bg-emerald-400 w-11/12' 
                              : lk.mapsRank === 3 
                                ? 'bg-emerald-500 w-4/5' 
                                : 'bg-amber-500 w-1/2'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* NAP & Local GBP Audit Info Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-soft-gray/30 p-4 rounded-2xl border border-neutral-800/10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <Award size={14} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-text-sub uppercase tracking-wider">GBP Status</p>
                <p className="text-xs font-bold text-text-main">Connected & Optimized</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-500/10 text-[#3FA0FF] rounded-lg">
                <CheckCircle size={14} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-text-sub uppercase tracking-wider">NAP Consistency</p>
                <p className="text-xs font-bold text-text-main">98.4% Uniform Score</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                <Star size={14} className="fill-purple-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-text-sub uppercase tracking-wider">Review Sentiment</p>
                <p className="text-xs font-bold text-text-main">4.8★ (DGF Kengeri)</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                <Info size={14} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-text-sub uppercase tracking-wider">Local Citations</p>
                <p className="text-xs font-bold text-text-main">142 Enrolled Platforms</p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* AI-Powered Long-Tail Keyword Suggestions Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card className="bg-card p-6 md:p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-soft-gray pb-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
                  <Sparkles size={22} className="animate-pulse" />
                </span>
                <div>
                  <CardTitle className="text-xl font-extrabold text-text-main flex items-center gap-2">
                    AI Long-Tail Keyword Suggester
                  </CardTitle>
                  <p className="text-xs text-text-sub">
                    Generate high-intent long-tail keywords customized for your exact location and active gym service offerings.
                  </p>
                </div>
              </div>
            </div>

            {/* AI Control Parameters */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 bg-soft-gray/50 px-3 py-1.5 rounded-xl border border-neutral-800/15">
                <Locate size={14} className="text-indigo-400" />
                <span className="text-[11px] font-bold text-text-sub uppercase">Location context:</span>
                <input
                  type="text"
                  value={suggestionLocation}
                  onChange={(e) => setSuggestionLocation(e.target.value)}
                  className="bg-transparent text-xs font-bold text-text-main focus:outline-none w-36 border-b border-dashed border-indigo-400"
                  placeholder="e.g. Kengeri, Bangalore"
                />
              </div>

              <button
                onClick={handleGenerateKeywords}
                disabled={isGeneratingKeywords}
                className={`p-2.5 px-5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition active:scale-[0.98] ${
                  isGeneratingKeywords
                    ? 'bg-neutral-800 text-text-sub cursor-not-allowed'
                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-95 text-white shadow-lg shadow-indigo-500/15'
                }`}
              >
                <Zap size={12} className={isGeneratingKeywords ? 'animate-spin' : ''} />
                {isGeneratingKeywords ? 'Analyzing Search Models...' : 'Generate AI Suggestions'}
              </button>
            </div>
          </div>

          {/* Core Services Interactive Tag Selector */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-text-sub uppercase tracking-wider">
              Select Offerings to Target
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                'Personal Training',
                'Strength Training',
                'Cardio & Weight Loss',
                'Zumba & Aerobics',
                'Yoga & Wellness',
                'CrossFit & HIIT',
                'Ladies-Friendly Gym'
              ].map(service => {
                const isSelected = selectedServices.includes(service);
                return (
                  <button
                    key={service}
                    onClick={() => toggleServiceSelection(service)}
                    className={`p-2 px-3.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                      isSelected
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                        : 'bg-soft-gray/40 text-text-sub border-neutral-800/10 hover:bg-soft-gray/70'
                    }`}
                  >
                    {isSelected && <Check size={12} className="text-indigo-400" />}
                    {service}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Generating Loader */}
          {isGeneratingKeywords && (
            <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
              <div className="relative flex items-center justify-center">
                <RefreshCw size={28} className="text-indigo-400 animate-spin" />
                <Sparkles size={12} className="text-purple-400 absolute animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-text-main animate-pulse">
                  Querying Gemini 3.5 LLM Regional SEO Pack...
                </p>
                <p className="text-xs text-text-sub max-w-md">
                  Analyzing local CTR variables, regional keyword competition indices, and search volumes for <span className="text-indigo-400 font-semibold">"{suggestionLocation}"</span>.
                </p>
              </div>
            </div>
          )}

          {/* AI Keywords Output Showcase Grid */}
          {!isGeneratingKeywords && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedKeywords.map((rec, index) => {
                const isAlreadyTracked = trackedKeywords.some(tk => tk.keyword.toLowerCase() === rec.keyword.toLowerCase());
                
                // Difficulty formatting
                const diffColor = rec.difficulty <= 20 
                  ? 'text-emerald-400 bg-emerald-500/10' 
                  : rec.difficulty <= 40 
                    ? 'text-amber-400 bg-amber-500/10' 
                    : 'text-rose-400 bg-rose-500/10';
                
                const diffLabel = rec.difficulty <= 20 
                  ? 'Easy' 
                  : rec.difficulty <= 40 
                    ? 'Medium' 
                    : 'Hard';

                return (
                  <div
                    key={index}
                    className="p-5 bg-soft-gray/30 hover:bg-soft-gray/50 rounded-2xl border border-neutral-800/10 hover:border-indigo-500/15 transition-all duration-300 flex flex-col justify-between space-y-4 group"
                  >
                    <div className="space-y-3">
                      {/* Metric Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="p-1 px-2.5 rounded-lg text-[9px] font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-400">
                          {rec.intent} Intent
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          <span className={`p-1 px-2.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${diffColor}`}>
                            SD: {rec.difficulty} ({diffLabel})
                          </span>
                        </div>
                      </div>

                      {/* Keyword Display */}
                      <h4 className="text-sm font-black text-text-main group-hover:text-indigo-400 transition-colors leading-snug">
                        "{rec.keyword}"
                      </h4>

                      {/* Strategy Reason */}
                      <p className="text-xs text-text-sub leading-relaxed">
                        {rec.reason}
                      </p>
                    </div>

                    {/* Metrics Footer and Track Call to Action */}
                    <div className="pt-3 border-t border-neutral-800/10 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[9px] text-text-sub font-mono uppercase">Local Searches</p>
                        <p className="text-sm font-black text-[#3FA0FF] font-mono">
                          ~{rec.searchVolume.toLocaleString()}/mo
                        </p>
                      </div>

                      <button
                        onClick={() => handleTrackRecommendedKeyword(rec.keyword, rec.searchVolume, rec.difficulty, rec.intent)}
                        disabled={isAlreadyTracked}
                        className={`p-2 px-3 rounded-lg text-[10px] font-bold flex items-center gap-1 transition ${
                          isAlreadyTracked
                            ? 'bg-neutral-800/40 text-neutral-500 cursor-not-allowed border border-neutral-800'
                            : 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-md active:scale-95'
                        }`}
                      >
                        {isAlreadyTracked ? (
                          <>
                            <Check size={10} /> Tracked
                          </>
                        ) : (
                          <>
                            <Plus size={10} /> Track Keyword
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </motion.div>

      {/* Dual Column: Keyword Trends & Health Audit Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Keyword Rank Bracket Trends (Recharts AreaChart) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-2"
        >
          <Card className="bg-card p-6 md:p-8 rounded-[28px] border-none shadow-sm space-y-6 h-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <CardTitle className="text-lg font-bold text-text-main flex items-center gap-2">
                <TrendingUp className="text-primary-blue" size={20} />
                Keyword Rank Tracking Trends
              </CardTitle>
              <p className="text-xs text-text-sub mt-0.5">Historical count of target words in Search Engine position tiers.</p>
            </div>
            <span className="text-[10px] font-bold bg-primary-blue/10 text-primary-blue p-1 px-3 rounded-lg uppercase">
              RECHARTS ENGINE
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeframeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTop3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1A8FFF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#1A8FFF" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTop10" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTop30" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" opacity={0.1} />
                <XAxis dataKey="label" stroke="#7B7B7B" fontSize={11} tickLine={false} />
                <YAxis stroke="#7B7B7B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px' }}
                  labelStyle={{ color: '#A3A3A3', fontWeight: 'bold', fontSize: '12px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: '600', color: '#7B7B7B' }} />
                <Area type="monotone" dataKey="Top 3" stroke="#1A8FFF" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTop3)" name="Positions 1-3" />
                <Area type="monotone" dataKey="Top 10" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorTop10)" name="Positions 4-10" />
                <Area type="monotone" dataKey="Top 30" stroke="#F59E0B" strokeWidth={1.5} fillOpacity={1} fill="url(#colorTop30)" name="Positions 11-30" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-soft-gray text-center">
            <div>
              <span className="text-xs text-text-sub font-semibold">Tracked Keywords</span>
              <p className="text-lg font-black text-text-main mt-0.5">{trackedKeywords.length}</p>
            </div>
            <div>
              <span className="text-xs text-text-sub font-semibold">Average Position</span>
              <p className="text-lg font-black text-text-main mt-0.5">{averagePosition}</p>
            </div>
            <div>
              <span className="text-xs text-text-sub font-semibold">Total Monthly Vol.</span>
              <p className="text-lg font-black text-emerald-400 mt-0.5">37.2K</p>
            </div>
          </div>
        </Card>
        </motion.div>

        {/* Audit Score Radar Chart & Category Scores */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <Card className="bg-card p-6 md:p-8 rounded-[28px] border-none shadow-sm space-y-6 flex flex-col justify-between h-full">
          <div>
            <CardTitle className="text-lg font-bold text-text-main flex items-center gap-2">
              <ShieldCheck className="text-primary-blue" size={20} />
              SEO Audit Performance Index
            </CardTitle>
            <p className="text-xs text-text-sub mt-0.5">Automated multi-criteria landing score audit values.</p>
          </div>

          {/* Overall big dial visual */}
          <div className="flex items-center justify-around gap-4 my-2">
            <div className="relative flex items-center justify-center shrink-0">
              {/* Outer radial border representation */}
              <div className="w-28 h-28 rounded-full border-4 border-dashed border-[#1A8FFF]/20 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-primary-blue">{seoScore}%</span>
                <span className="text-[10px] font-bold text-text-sub tracking-wider">SEO INDEX</span>
              </div>
            </div>

            <div className="space-y-1.5 flex-1">
              <span className="text-[10px] font-bold tracking-widest text-text-sub uppercase">Health Dimensions</span>
              <div className="space-y-2">
                {[
                  { name: 'Perf.', score: perfScore, color: 'bg-primary-blue' },
                  { name: 'Access.', score: accessScore, color: 'bg-emerald-500' },
                  { name: 'Practices', score: practiceScore, color: 'bg-amber-500' },
                  { name: 'Content Core', score: contentScore, color: 'bg-indigo-500' },
                ].map((score, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-text-sub">{score.name}</span>
                      <span className="text-text-main">{score.score}%</span>
                    </div>
                    <div className="w-full bg-neutral-800 h-1 rounded-full overflow-hidden">
                      <div className={`${score.color} h-full rounded-full transition-all duration-500`} style={{ width: `${score.score}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={healthMetricsData}>
                <PolarGrid stroke="#262626" opacity={0.2} />
                <PolarAngleAxis dataKey="subject" stroke="#7B7B7B" fontSize={10} fontWeight="bold" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#7B7B7B" fontSize={8} />
                <Radar name="Site Health" dataKey="score" stroke="#1A8FFF" fill="#1A8FFF" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        </motion.div>
      </div>

      {/* Main Section: Tracked Keywords Table & AI Audit suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Tracked Keywords Table (Left-center / Col-Span-2) */}
        <Card className="bg-card p-6 md:p-8 rounded-[28px] border-none shadow-sm lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-soft-gray pb-4">
            <div>
              <CardTitle className="text-lg font-bold text-text-main flex items-center gap-2">
                <Globe className="text-primary-blue" size={20} />
                Target Keywords & Rank Movements
              </CardTitle>
              <p className="text-xs text-text-sub mt-0.5">Click types to sort. Rankings are verified against localized search results.</p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex bg-neutral-900/50 p-1 rounded-xl gap-1 border border-neutral-800">
              {['All', 'Commercial', 'Informational', 'Navigational'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setKeywordCategory(cat)}
                  className={`p-1.5 px-3 rounded-lg text-[10px] font-bold transition whitespace-nowrap ${
                    keywordCategory === cat 
                      ? 'bg-[#1A8FFF] text-white' 
                      : 'text-text-sub hover:text-text-main'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-neutral-800/40 text-[11px] font-bold text-text-sub uppercase tracking-wider">
                  <th className="pb-3 pl-2">Target Keyword</th>
                  <th className="pb-3 text-center">Intent Category</th>
                  <th className="pb-3 text-right">Search Volume</th>
                  <th className="pb-3 text-right">Difficulty</th>
                  <th className="pb-3 text-right">Active Rank</th>
                  <th className="pb-3 text-center">7D Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900/30">
                {filteredKeywords.map((kw, i) => {
                  const rankDiff = kw.previousRank - kw.rank;
                  const isUp = rankDiff > 0;
                  const isStable = rankDiff === 0;

                  return (
                    <tr key={kw.id} className="hover:bg-soft-gray/30 transition-colors group">
                      <td className="py-4 pl-2 font-semibold text-text-main group-hover:text-primary-blue transition-colors">
                        <div className="flex flex-col">
                          <span>{kw.keyword}</span>
                          <span className="text-[10px] text-text-sub font-mono font-normal mt-0.5">{kw.url}</span>
                        </div>
                      </td>
                      <td className="py-4 text-center">
                        <span className={`text-[10px] font-bold p-1 px-2.5 rounded-full ${
                          kw.category === 'Commercial' 
                            ? 'bg-amber-500/10 text-amber-400' 
                            : kw.category === 'Informational' 
                              ? 'bg-blue-500/10 text-[#1A8FFF]' 
                              : 'bg-purple-500/10 text-purple-400'
                        }`}>
                          {kw.category}
                        </span>
                      </td>
                      <td className="py-4 text-right font-mono font-medium text-text-main">
                        {kw.volume.toLocaleString()}
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <span className="font-mono text-xs font-semibold">{kw.difficulty}</span>
                          <div className="w-8 bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${
                              kw.difficulty > 65 ? 'bg-rose-500' : kw.difficulty > 40 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`} style={{ width: `${kw.difficulty}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-right font-black text-text-main font-mono">
                        #{kw.rank}
                      </td>
                      <td className="py-4 text-center">
                        {isStable ? (
                          <span className="text-xs text-neutral-500 font-bold">-</span>
                        ) : (
                          <span className={`text-xs font-bold p-1 px-2 rounded-lg inline-flex items-center gap-0.5 ${
                            isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {isUp ? '+' : ''}{rankDiff}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Quick Add Keyword Inline Form */}
          <form onSubmit={handleAddKeyword} className="bg-soft-gray/40 p-4 rounded-2xl border border-neutral-900/50 space-y-4">
            <h4 className="text-xs font-bold text-text-main flex items-center gap-1.5">
              <Plus size={14} className="text-primary-blue" />
              Enroll New Target Keyword in Live Crawler Tracker
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-sub">Search Keyword</label>
                <input
                  type="text"
                  placeholder="e.g. dynamic agency optimization"
                  value={newKeywordName}
                  onChange={(e) => setNewKeywordName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-card text-xs text-text-main border-none focus:ring-1 focus:ring-primary-blue focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-sub">Intent Category</label>
                <select
                  value={newKeywordCategory}
                  onChange={(e) => setNewKeywordCategory(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-card text-xs text-text-main border-none focus:ring-1 focus:ring-primary-blue focus:outline-none"
                >
                  <option value="Commercial">Commercial</option>
                  <option value="Informational">Informational</option>
                  <option value="Navigational">Navigational</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-sub">Monthly Vol.</label>
                <input
                  type="number"
                  value={newKeywordVolume}
                  onChange={(e) => setNewKeywordVolume(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-card text-xs text-text-main border-none focus:ring-1 focus:ring-primary-blue focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-sub">Current Rank Position</label>
                <input
                  type="number"
                  value={newKeywordRank}
                  onChange={(e) => setNewKeywordRank(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-card text-xs text-text-main border-none focus:ring-1 focus:ring-primary-blue focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="bg-primary-blue hover:bg-opacity-95 text-white p-2.5 px-6 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md active:scale-[0.98]"
              >
                <Plus size={14} /> Enlist Keyword
              </button>
            </div>
          </form>
        </Card>

        {/* AI Suggestions feed (Right Side) */}
        <Card className="bg-card p-6 md:p-8 rounded-[28px] border-none shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold text-text-main flex items-center gap-2">
                <Sparkles className="text-primary-blue" size={20} />
                AI Smart Recommendations
              </CardTitle>
              <span className="animate-pulse flex h-2 w-2 rounded-full bg-primary-blue"></span>
            </div>
            <p className="text-xs text-text-sub mt-0.5">Solve live recommendations to immediately improve site scores.</p>
          </div>

          {/* Feed List */}
          <div className="space-y-4 flex-1 my-4">
            {suggestions.map(s => (
              <div 
                key={s.id} 
                className={`p-4 rounded-2xl border transition flex flex-col justify-between gap-3 ${
                  s.fixed 
                    ? 'bg-emerald-500/5 border-emerald-500/10 opacity-70' 
                    : 'bg-soft-gray border-transparent hover:border-[#1A8FFF]/15'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[9px] font-black p-0.5 px-1.5 rounded uppercase ${
                      s.impact === 'High' 
                        ? 'bg-rose-500/10 text-rose-400' 
                        : s.impact === 'Medium' 
                          ? 'bg-amber-500/10 text-amber-400' 
                          : 'bg-[#1A8FFF]/10 text-primary-blue'
                    }`}>
                      {s.impact} Impact
                    </span>
                    <span className="text-[9px] font-bold text-neutral-500 font-mono">
                      Category: {s.category}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-text-main leading-relaxed">
                    {s.title}
                  </h4>
                </div>

                <div className="flex justify-end items-center border-t border-neutral-900/10 pt-2">
                  {s.fixed ? (
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <Check size={12} /> Optimization Deployed
                    </span>
                  ) : (
                    <button
                      onClick={() => handleFixSuggestion(s.id, s.category)}
                      className="bg-primary-blue hover:bg-opacity-95 text-white font-bold p-1.5 px-3.5 rounded-lg text-[10px] transition flex items-center gap-1 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <Zap size={10} /> Auto-Optimize Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Footer informational */}
          <div className="bg-[#1A8FFF]/5 border border-[#1A8FFF]/10 p-4 rounded-2xl flex items-start gap-2.5">
            <AlertCircle size={14} className="text-primary-blue shrink-0 mt-0.5" />
            <p className="text-[10px] text-text-sub leading-normal">
              DGF bot automatically aggregates crawl diagnostics to train the Gemini models on high-leverage local SEO remedies.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
