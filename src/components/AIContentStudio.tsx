import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui';
import { Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function AIContentStudio() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setResult('');
    try {
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': session ? `Bearer ${session.access_token}` : ''
        },
        body: JSON.stringify({ prompt: `Generate content: ${prompt}` }),
      });
      const data = await response.json();
      if (data.success) {
        setResult(data.text);
      } else {
        throw new Error(data.error || 'Generation failed');
      }
    } catch (error: any) {
      setResult('Error generating content: ' + (error.message || 'Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-gray-900 border-gray-800 shadow-xl">
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Sparkles size={16} className="text-green-400" />
          AI Content Studio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="What should we generate? (e.g., 'Instagram caption for a new gym transformation')"
          className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-green-500"
          rows={4}
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt}
          className="bg-green-500 hover:bg-green-400 text-black font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition disabled:opacity-50"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          Generate with AI
        </button>
        {result && (
          <div className="bg-gray-950 border border-gray-800 p-4 rounded-lg text-sm text-gray-300 mt-4 leading-relaxed">
            {result}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
