import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui';
import { Loader2, Bot, BarChart3 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useToast } from '../context/ToastContext';

interface PageSpeedScoreData {
  performanceScore: number;
  opportunities: string[];
  diagnostics: {
    fcp: string;
    lcp: string;
    cls: string;
    tti: string;
  };
}

export default function CompetitorAnalysis() {
  const { toast } = useToast();
  const [yourUrl, setYourUrl] = useState('https://');
  const [compUrl, setCompUrl] = useState('https://');
  const [loading, setLoading] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const [yourData, setYourData] = useState<PageSpeedScoreData | null>(null);
  const [compData, setCompData] = useState<PageSpeedScoreData | null>(null);
  const [aiInsights, setAiInsights] = useState<string[]>([]);

  const handleAnalyze = async () => {
    if (!yourUrl.startsWith('http') || !compUrl.startsWith('http')) {
      toast("Please enter fully-qualified URLs starting with http:// or https://", "error");
      return;
    }

    setLoading(true);
    try {
      // Concurrently run PageSpeed audit analysis for both domains
      const [yourRes, compRes] = await Promise.all([
        fetch('/api/seo/pagespeed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: yourUrl, strategy: 'mobile' })
        }),
        fetch('/api/seo/pagespeed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: compUrl, strategy: 'mobile' })
        })
      ]);

      const youJson = await yourRes.json();
      const compJson = await compRes.json();

      if (youJson.error) throw new Error(`Your URL audit failed: ${youJson.error}`);
      if (compJson.error) throw new Error(`Competitor URL audit failed: ${compJson.error}`);

      setYourData(youJson);
      setCompData(compJson);

      // Call Gemini for comparison insights
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      
      let generatedInsights = [
        "Your site load speeds are comparable to the competitor.",
        "Address primary rendering optimizations to close the gap.",
        "Add key schema markup definitions to improve search prominence."
      ];

      if (token) {
        try {
          const prompt = `Perform a brief SEO SEO comparison analysis.
Your Website Audit results: Score ${youJson.performanceScore}/100, LCP ${youJson.diagnostics.lcp}, FCP ${youJson.diagnostics.fcp}, Opportunities: ${youJson.opportunities.join(', ') || 'None'}.
Competitor Website Audit results: Score ${compJson.performanceScore}/100, LCP ${compJson.diagnostics.lcp}, FCP ${compJson.diagnostics.fcp}, Opportunities: ${compJson.opportunities.join(', ') || 'None'}.
Generate 3 direct, bulleted comparative recommendations (each under 15 words) for the client. Output as a clean JSON array of strings:`;

          const aiRes = await fetch('/api/ai/generate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ prompt })
          });
          const aiJson = await aiRes.json();
          if (aiJson.success && aiJson.text) {
            const parsed = JSON.parse(aiJson.text.trim());
            if (Array.isArray(parsed)) {
              generatedInsights = parsed;
            }
          }
        } catch (aiErr) {
          console.warn("Could not generate comparison insights with Gemini:", aiErr);
        }
      }

      setAiInsights(generatedInsights);

      // Log competitor comparison search to Supabase
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('agency_id')
            .eq('id', user.id)
            .maybeSingle();

          await supabase.from('competitors').insert({
            agency_id: profile?.agency_id || null,
            own_website: yourUrl,
            competitor_website: compUrl,
            analysis_summary: {
              yourScore: youJson.performanceScore,
              compScore: compJson.performanceScore,
              insights: generatedInsights
            }
          });
        }
      } catch (dbErr) {
        console.warn("Failed to log competitor record in Supabase:", dbErr);
      }

      setAnalyzed(true);
      toast("Competitor analysis completed successfully!", "success");
    } catch (err: any) {
      toast(`Analysis failed: ${err.message || err}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const comparisonData = [
    { factor: 'Lighthouse Performance Score', you: yourData ? `${yourData.performanceScore}/100` : 'N/A', comp: compData ? `${compData.performanceScore}/100` : 'N/A', winner: yourData && compData ? (yourData.performanceScore >= compData.performanceScore ? 'You' : 'Competitor') : 'N/A' },
    { factor: 'First Contentful Paint (FCP)', you: yourData?.diagnostics.fcp || 'N/A', comp: compData?.diagnostics.fcp || 'N/A', winner: yourData && compData ? (parseFloat(yourData.diagnostics.fcp) <= parseFloat(compData.diagnostics.fcp) ? 'You' : 'Competitor') : 'N/A' },
    { factor: 'Largest Contentful Paint (LCP)', you: yourData?.diagnostics.lcp || 'N/A', comp: compData?.diagnostics.lcp || 'N/A', winner: yourData && compData ? (parseFloat(yourData.diagnostics.lcp) <= parseFloat(compData.diagnostics.lcp) ? 'You' : 'Competitor') : 'N/A' },
    { factor: 'Cumulative Layout Shift (CLS)', you: yourData?.diagnostics.cls || 'N/A', comp: compData?.diagnostics.cls || 'N/A', winner: yourData && compData ? (parseFloat(yourData.diagnostics.cls) <= parseFloat(compData.diagnostics.cls) ? 'You' : 'Competitor') : 'N/A' },
    { factor: 'Time to Interactive (TTI)', you: yourData?.diagnostics.tti || 'N/A', comp: compData?.diagnostics.tti || 'N/A', winner: yourData && compData ? (parseFloat(yourData.diagnostics.tti) <= parseFloat(compData.diagnostics.tti) ? 'You' : 'Competitor') : 'N/A' },
  ];

  return (
    <div className="space-y-8">
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <h2 className="text-2xl font-bold mb-2">Competitor Analysis</h2>
        <p className="text-text-sub mb-6">Compare your SEO performance against competitors and identify ranking opportunities.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-sub ml-1">Your Website URL</label>
            <input 
              type="text" 
              placeholder="https://your-website.com" 
              value={yourUrl} 
              onChange={(e) => setYourUrl(e.target.value)}
              className="w-full p-4 rounded-2xl bg-soft-gray border-none text-text-main text-sm" 
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-sub ml-1">Competitor Website URL</label>
            <input 
              type="text" 
              placeholder="https://competitor-website.com" 
              value={compUrl} 
              onChange={(e) => setCompUrl(e.target.value)}
              className="w-full p-4 rounded-2xl bg-soft-gray border-none text-text-main text-sm" 
            />
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={loading}
            className="md:col-span-2 bg-primary-blue text-white font-bold px-8 py-4 rounded-2xl hover:bg-blue-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Auditing domains concurrently (this may take up to 20 seconds)...</span>
              </>
            ) : (
              <>
                <BarChart3 size={18} />
                <span>Analyze Competitor</span>
              </>
            )}
          </button>
        </div>
      </Card>

      {analyzed && yourData && compData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 rounded-[28px] border-none shadow-sm">
                <CardTitle className="text-lg mb-4 text-primary-blue">Your Web Audit</CardTitle>
                <div className="space-y-3 text-sm text-text-main font-medium">
                    <p>Performance score: <span className="font-bold">{yourData.performanceScore}/100</span></p>
                    <p>First contentful paint: <span className="font-mono text-xs">{yourData.diagnostics.fcp}</span></p>
                    <p>Largest contentful paint: <span className="font-mono text-xs">{yourData.diagnostics.lcp}</span></p>
                    <p>Time to Interactive: <span className="font-mono text-xs">{yourData.diagnostics.tti}</span></p>
                </div>
            </Card>
            <Card className="p-6 rounded-[28px] border-none shadow-sm bg-accent-orange/10">
                <CardTitle className="text-lg mb-4 text-accent-orange">Competitor Audit</CardTitle>
                <div className="space-y-3 text-sm text-text-main font-medium">
                    <p>Performance score: <span className="font-bold">{compData.performanceScore}/100</span></p>
                    <p>First contentful paint: <span className="font-mono text-xs">{compData.diagnostics.fcp}</span></p>
                    <p>Largest contentful paint: <span className="font-mono text-xs">{compData.diagnostics.lcp}</span></p>
                    <p>Time to Interactive: <span className="font-mono text-xs">{compData.diagnostics.tti}</span></p>
                </div>
            </Card>
          </div>

          <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
            <CardHeader className="p-0 mb-6"><CardTitle className="text-xl font-bold">Lighthouse Core Web Vitals Comparison</CardTitle></CardHeader>
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-text-sub border-b border-soft-gray">
                        <th className="text-left pb-4">Performance Indicator</th>
                        <th className="text-left pb-4">You</th>
                        <th className="text-left pb-4">Competitor</th>
                        <th className="text-left pb-4">Winner</th>
                    </tr>
                </thead>
                <tbody>
                    {comparisonData.map((row, i) => (
                        <tr key={i} className="border-b border-soft-gray last:border-none">
                            <td className="py-4 font-semibold text-text-main">{row.factor}</td>
                            <td className="py-4 font-mono text-xs">{row.you}</td>
                            <td className="py-4 font-mono text-xs">{row.comp}</td>
                            <td className={`py-4 font-bold text-xs ${row.winner === 'You' ? 'text-success-green bg-emerald-500/10 px-2 rounded' : 'text-accent-orange bg-amber-500/10 px-2 rounded'}`}>
                              {row.winner}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
              <CardTitle className="text-xl font-bold mb-6">Page Opportunities Found</CardTitle>
              <div className="space-y-3">
                {yourData.opportunities.map((opp, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-soft-gray p-4 rounded-2xl text-xs font-semibold text-text-main">
                    {opp}
                  </div>
                ))}
                {yourData.opportunities.length === 0 && (
                  <div className="text-text-sub text-xs">No key opportunities detected by Lighthouse. Good job!</div>
                )}
              </div>
            </Card>
            <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
              <CardTitle className="text-xl font-bold mb-6">AI Strategy & Competitor Insights</CardTitle>
              <div className="space-y-4 text-sm font-medium">
                {aiInsights.map((insight, idx) => (
                  <div key={idx} className="flex items-start gap-3 bg-soft-gray p-4 rounded-2xl text-text-main">
                    <Bot className="text-primary-blue shrink-0 animate-pulse" size={20}/> 
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
