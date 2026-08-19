import { useState } from 'react';
import { Bot, Send, User, ChevronRight, Zap, Lightbulb, Link, Key, Settings } from 'lucide-react';
import { Card } from './ui';
import { supabase } from '../lib/supabaseClient';

type Message = { id: number; sender: 'user' | 'ai'; text: string; time: string };

const initialMessages: Message[] = [
  { id: 1, sender: 'user', text: 'Analyze my homepage SEO.', time: '10:30 AM' },
  { id: 2, sender: 'ai', text: 'I found 5 important improvements: meta title, meta description, image alt tags, page speed, and schema markup.', time: '10:31 AM' },
];

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setInput('');
    setLoading(true);
    try {
        const { data: { session } } = await supabase.auth.getSession();
        
        const response = await fetch('/api/ai/seo-assistant', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': session ? `Bearer ${session.access_token}` : ''
            },
            body: JSON.stringify({ message: text }),
        });
        const data = await response.json();
        
        if (data.success && data.data?.reply) {
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: data.data.reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        } else {
            throw new Error(data.error || 'Failed to get reply');
        }
    } catch (error: any) {
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: "Sorry, I encountered an error: " + (error.message || "Please try again later."), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-200px)] gap-6">
      {/* Chats Sidebar */}
      <div className="w-64 bg-card p-6 rounded-[28px] overflow-hidden flex flex-col shadow-sm">
        <h3 className="font-bold mb-6 text-text-main">Recent Chats</h3>
        <div className="space-y-4 flex-1 overflow-y-auto">
            {['Website Audit Help', 'Meta Title Fix', 'Keyword Strategy', 'Blog Ideas'].map(chat => (
                <div key={chat} className="text-sm font-medium text-text-sub hover:text-primary-blue cursor-pointer bg-soft-gray p-4 rounded-2xl">{chat}</div>
            ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col gap-6">
        <Card className="flex-1 bg-card p-8 rounded-[28px] border-none shadow-sm overflow-hidden flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-6">
                {messages.map(m => (
                    <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] p-4 rounded-3xl ${m.sender === 'user' ? 'bg-primary-blue text-white' : 'bg-soft-gray text-text-main'}`}>
                            <p className="text-sm">{m.text}</p>
                            <span className="text-[10px] opacity-70 block mt-2">{m.time}</span>
                        </div>
                    </div>
                ))}
                {loading && <div className="text-sm text-text-sub ml-4">Typing...</div>}
            </div>
            
            <div className="mt-6 flex gap-2">
                <input 
                    value={input} 
                    onChange={e => setInput(e.target.value)}
                    placeholder="Ask DGF AI SEO anything..." 
                    className="flex-1 p-4 rounded-2xl bg-soft-gray border-none text-sm"
                />
                <button onClick={() => sendMessage(input)} className="bg-primary-blue text-white p-4 rounded-2xl"><Send size={20}/></button>
            </div>
        </Card>
      </div>

      {/* Actions Panel */}
      <div className="w-72 space-y-6">
        <Card className="bg-primary-blue text-white p-6 rounded-[28px] border-none shadow-lg">
            <h3 className="font-bold mb-4">Quick SEO Actions</h3>
            <div className="space-y-3">
                {['Generate Meta Title', 'Generate Meta Description', 'Suggest Keywords', 'Create Blog Outline', 'Fix Alt Text'].map(action => (
                    <button key={action} className="w-full text-left bg-white/10 hover:bg-white/20 p-3 rounded-2xl text-sm flex items-center gap-2">
                        <Zap size={16}/> {action}
                    </button>
                ))}
            </div>
        </Card>
      </div>
    </div>
  );
}
