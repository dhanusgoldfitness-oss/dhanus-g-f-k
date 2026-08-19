import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui';
import { Search, Loader2, Plus, Bot, Check } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useToast } from '../context/ToastContext';

interface SuggestionKeyword {
  keyword: string;
  searchVolume: number;
  difficulty: number;
  intent: string;
  reason: string;
  added?: boolean;
}

export default function KeywordResearch() {
  const { toast } = useToast();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('Bangalore, India');
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [keywords, setKeywords] = useState<SuggestionKeyword[]>([]);

  const handleSearch = async () => {
    if (!keyword.trim()) {
      toast("Please enter a seed keyword.", "error");
      return;
    }
    setLoading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;

      const response = await fetch('/api/ai/keyword-suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          location,
          services: [keyword]
        })
      });

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || "Failed to generate suggestions.");
      }

      setKeywords(result.keywords || []);
      setScanned(true);
      toast("Keyword suggestions generated successfully!", "success");
    } catch (err: any) {
      console.error(err);
      toast(`Error finding keywords: ${err.message || err}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddKeyword = async (item: SuggestionKeyword, index: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast("Please log in to save keywords.", "error");
        return;
      }

      // Query user's agency profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('agency_id')
        .eq('id', user.id)
        .maybeSingle();

      const agencyId = profile?.agency_id || null;

      const { error } = await supabase
        .from('keywords')
        .insert({
          agency_id: agencyId,
          keyword: item.keyword,
          search_volume: item.searchVolume,
          difficulty: item.difficulty,
          intent: item.intent,
          target_url: item.reason, // Store strategic suggestion here
          is_estimated: true
        });

      if (error) throw error;

      // Update local state to show check icon
      const updated = [...keywords];
      updated[index].added = true;
      setKeywords(updated);

      toast(`Saved "${item.keyword}" to your active keywords monitor.`, "success");
    } catch (err: any) {
      toast(`Could not save keyword: ${err.message}`, "error");
    }
  };

  return (
    <div className="space-y-8">
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <h2 className="text-2xl font-bold mb-2">Keyword Research</h2>
        <p className="text-text-sub mb-6">Find profitable keywords, long-tail keywords, and local SEO opportunities using AI.</p>
        <div className="flex flex-col md:flex-row gap-4">
          <input 
            type="text" 
            placeholder="Enter seed topic (e.g. Gym membership, Zumba classes)" 
            value={keyword} 
            onChange={(e) => setKeyword(e.target.value)}
            className="flex-1 p-4 rounded-2xl bg-soft-gray border-none text-text-main text-sm" 
          />
          <input 
            type="text" 
            placeholder="Location Target" 
            value={location} 
            onChange={(e) => setLocation(e.target.value)}
            className="p-4 rounded-2xl bg-soft-gray border-none text-text-main text-sm w-full md:w-48" 
          />
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="p-4 rounded-2xl bg-soft-gray border-none text-text-main text-sm"
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Kannada">Kannada</option>
          </select>
          <button 
            onClick={handleSearch}
            disabled={loading}
            className="bg-primary-blue text-white font-bold px-8 py-4 rounded-2xl hover:bg-blue-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
            <span>Find Keywords</span>
          </button>
        </div>
      </Card>

      {scanned && (
        <>
            <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
                <CardHeader className="p-0 mb-6"><CardTitle className="text-xl font-bold">Keyword Ideas & Difficulty Range</CardTitle></CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-text-sub border-b border-soft-gray">
                                    <th className="text-left pb-4">Keyword</th>
                                    <th className="text-left pb-4">Volume</th>
                                    <th className="text-left pb-4">Difficulty</th>
                                    <th className="text-left pb-4">Search Intent</th>
                                    <th className="text-left pb-4">Strategic recommendation</th>
                                    <th className="text-center pb-4">Track</th>
                                </tr>
                            </thead>
                            <tbody>
                                {keywords.map((k, i) => (
                                    <tr key={i} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/10 transition">
                                        <td className="py-4 font-semibold text-text-main">{k.keyword}</td>
                                        <td className="py-4 font-mono text-xs">{k.searchVolume?.toLocaleString()}</td>
                                        <td className="py-4">
                                          <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs">{k.difficulty}/100</span>
                                            <div className="w-16 h-2 bg-soft-gray rounded-full overflow-hidden hidden sm:block">
                                              <div 
                                                className={`h-full ${k.difficulty > 50 ? 'bg-rose-500' : k.difficulty > 30 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                style={{ width: `${k.difficulty}%` }}
                                              />
                                            </div>
                                          </div>
                                        </td>
                                        <td className="py-4">
                                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary-blue/10 text-primary-blue">
                                            {k.intent}
                                          </span>
                                        </td>
                                        <td className="py-4 text-xs text-text-sub max-w-xs">{k.reason}</td>
                                        <td className="py-4 text-center">
                                          <button 
                                            onClick={() => handleAddKeyword(k, i)}
                                            disabled={k.added}
                                            className={`p-2 rounded-xl transition ${k.added ? 'bg-emerald-500/20 text-emerald-400 cursor-default' : 'bg-soft-gray text-text-main hover:bg-primary-blue hover:text-white'}`}
                                          >
                                            {k.added ? <Check size={16}/> : <Plus size={16}/>}
                                          </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
                    <CardTitle className="text-xl font-bold mb-6">Long-Tail Queries Identified</CardTitle>
                    <div className="space-y-3">
                        {keywords.filter(k => k.keyword.split(' ').length > 3).slice(0, 4).map(k => (
                            <div key={k.keyword} className="bg-soft-gray p-4 rounded-2xl text-sm font-medium text-text-main">{k.keyword}</div>
                        ))}
                        {keywords.filter(k => k.keyword.split(' ').length > 3).length === 0 && (
                            <div className="text-text-sub text-sm">No long-tail queries found. Try a broader seed topic.</div>
                        )}
                    </div>
                 </Card>
                 <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
                    <CardTitle className="text-xl font-bold mb-6">AI Strategy Advisory</CardTitle>
                    <div className="space-y-4">
                        {[
                          "Focus on Transactional and Local search intent keywords first to convert high-intent users.",
                          "Build specific standalone pages/blogs targeting each selected long-tail keyword.",
                          "Integrate localized terms naturally in your page titles and header metadata tags."
                        ].map((s, idx) => (
                            <div key={idx} className="flex items-start gap-3 bg-soft-gray p-4 rounded-2xl text-sm font-medium">
                                <Bot className="text-primary-blue shrink-0" size={20}/> {s}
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
