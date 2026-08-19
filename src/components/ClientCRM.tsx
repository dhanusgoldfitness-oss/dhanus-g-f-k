import React, { useState, useEffect } from 'react';
import { Card } from './ui';
import { Users, Briefcase, FileText, DollarSign, Clock, Plus, Search, MoreVertical, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useToast } from '../context/ToastContext';

interface ClientRecord {
  id?: string;
  name: string;
  business: string;
  website: string;
  email: string;
  seoScore: number;
  status: string;
  plan: string;
  created_at?: string;
}

const DEFAULT_CLIENTS: ClientRecord[] = [
  { name: 'Acme Corp', business: 'Manufacturing', website: 'acme.com', seoScore: 89, status: 'Active', plan: 'Gold', email: 'contact@acme.com' },
  { name: 'Globex Inc', business: 'Tech', website: 'globex.com', seoScore: 78, status: 'In Progress', plan: 'Silver', email: 'contact@globex.com' },
];

export default function ClientCRM() {
  const { toast } = useToast();
  const [view, setView] = useState<'list' | 'add'>('list');
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState('Gold');

  const shouldUseSupabase = async (): Promise<boolean> => {
    if (!isSupabaseConfigured || !supabase) return false;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return Boolean(session?.user);
    } catch {
      return false;
    }
  };

  const loadClients = async () => {
    setLoading(true);
    try {
      if (await shouldUseSupabase()) {
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .order('name', { ascending: true });
        
        if (!error && data) {
          setClients(data.map(d => ({
            id: d.id,
            name: d.name,
            business: d.business || '',
            website: d.website || '',
            email: d.email || '',
            seoScore: d.seo_score || 80,
            status: d.status || 'Active',
            plan: d.plan || 'Gold'
          })));
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Could not query Supabase clients table, falling back to local storage:", err);
    }

    // Local Storage Fallback
    const local = localStorage.getItem('dgf_crm_clients');
    if (local) {
      setClients(JSON.parse(local));
    } else {
      localStorage.setItem('dgf_crm_clients', JSON.stringify(DEFAULT_CLIENTS));
      setClients(DEFAULT_CLIENTS);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast('Please provide a client name.', 'error');
      return;
    }

    const newClient: ClientRecord = {
      name: name.trim(),
      business: business.trim() || 'General',
      website: website.trim() || 'N/A',
      email: email.trim() || 'N/A',
      seoScore: Math.floor(Math.random() * 20) + 75, // Random starting score
      status: 'Active',
      plan
    };

    setLoading(true);
    try {
      if (await shouldUseSupabase()) {
        const { error } = await supabase
          .from('clients')
          .insert({
            name: newClient.name,
            business: newClient.business,
            website: newClient.website,
            email: newClient.email,
            seo_score: newClient.seoScore,
            status: newClient.status,
            plan: newClient.plan
          });

        if (error) throw error;
      }
    } catch (err: any) {
      console.warn("Supabase client insertion failed, falling back to local storage:", err);
    }

    // Local Storage Fallback & State Sync
    const updated = [newClient, ...clients];
    localStorage.setItem('dgf_crm_clients', JSON.stringify(updated));
    setClients(updated);
    
    toast(`Client "${newClient.name}" saved successfully!`, 'success');
    
    // Reset Form
    setName('');
    setBusiness('');
    setWebsite('');
    setEmail('');
    setPlan('Gold');
    setView('list');
    setLoading(false);
  };

  // Filter search queries
  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.business.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.website.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Dashboard Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {[
          { icon: Users, title: 'Total Clients', value: clients.length },
          { icon: Briefcase, title: 'Active Projects', value: clients.filter(c => c.status === 'Active').length },
          { icon: FileText, title: 'Pending Reports', value: '3' },
          { icon: DollarSign, title: 'Revenue', value: `₹${(clients.length * 15000).toLocaleString()}` },
          { icon: Clock, title: 'Expiring Plan', value: clients.filter(c => c.plan === 'Silver').length },
          { icon: CheckCircle2, title: 'Tasks Due', value: '5' },
        ].map((item, i) => (
          <Card key={i} className="p-6 rounded-[28px] border-none shadow-sm flex flex-col items-center justify-center gap-2">
            <item.icon className="text-primary-blue" size={24} />
            <h3 className="text-[10px] font-semibold text-text-sub text-center">{item.title}</h3>
            <p className="text-lg font-bold text-text-main">{item.value}</p>
          </Card>
        ))}
      </div>

      {/* Actions & List */}
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
            <h2 className="text-2xl font-bold">Client Management</h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-soft-gray p-3 pl-10 rounded-xl text-xs text-text-main focus:outline-none w-56 border-none"
                />
                <Search size={14} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-text-sub" />
              </div>
              <button 
                onClick={() => setView(view === 'list' ? 'add' : 'list')} 
                className="flex items-center gap-2 bg-primary-blue text-white px-6 py-3 rounded-2xl font-bold text-xs active:scale-95 transition-transform"
              >
                  <Plus size={16}/> {view === 'list' ? 'Add Client' : 'View Clients'}
              </button>
            </div>
        </div>

        {loading ? (
          <div className="text-center py-10 text-xs text-text-sub">Loading clients...</div>
        ) : view === 'list' ? (
          filteredClients.length === 0 ? (
            <div className="text-center py-10 text-xs text-text-sub">No matching clients found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                  <thead>
                      <tr className="text-text-sub border-b border-soft-gray">
                          <th className="text-left pb-4">Client Name</th>
                          <th className="text-left pb-4">Business</th>
                          <th className="text-left pb-4">Website</th>
                          <th className="text-left pb-4">SEO Score</th>
                          <th className="text-left pb-4">Status</th>
                          <th className="text-left pb-4">Plan</th>
                          <th className="text-left pb-4">Action</th>
                      </tr>
                  </thead>
                  <tbody>
                      {filteredClients.map((c, i) => (
                          <tr key={i} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/20 transition">
                              <td className="py-4 font-semibold">{c.name}</td>
                              <td className="py-4 text-text-sub">{c.business}</td>
                              <td className="py-4 font-mono text-xs">{c.website}</td>
                              <td className="py-4">
                                <span className={`px-2 py-0.5 rounded text-xs font-bold ${c.seoScore >= 80 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                  {c.seoScore}/100
                                </span>
                              </td>
                              <td className="py-4">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.status === 'Active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-sky-500/15 text-sky-400'}`}>
                                  {c.status}
                                </span>
                              </td>
                              <td className="py-4 font-bold text-primary-blue">{c.plan}</td>
                              <td className="py-4 flex gap-2">
                                  <a href={c.website.startsWith('http') ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer" className="bg-soft-gray p-2 rounded-xl text-text-sub hover:text-primary-blue text-xs font-bold transition">Visit</a>
                                  <button className="bg-soft-gray p-2 rounded-xl text-text-sub"><MoreVertical size={14}/></button>
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
            </div>
          )
        ) : (
            <form onSubmit={handleSaveClient} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-sub">Client Name</label>
                      <input 
                        required 
                        placeholder="e.g. Acme Corp" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-sub">Business / Industry</label>
                      <input 
                        placeholder="e.g. Manufacturing" 
                        value={business}
                        onChange={(e) => setBusiness(e.target.value)}
                        className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-sub">Website URL</label>
                      <input 
                        placeholder="e.g. acme.com" 
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-sub">Client Email</label>
                      <input 
                        type="email"
                        placeholder="e.g. contact@acme.com" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-sub">Billing Plan</label>
                      <select 
                        value={plan} 
                        onChange={(e) => setPlan(e.target.value)}
                        className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium text-text-sub"
                      >
                        <option value="Gold">Gold Tier (Premium)</option>
                        <option value="Silver">Silver Tier (Standard)</option>
                        <option value="Bronze">Bronze Tier (Basic)</option>
                      </select>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button type="submit" className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-bold shadow-md hover:bg-opacity-90 transition active:scale-95">Save Client</button>
                    <button type="button" onClick={() => setView('list')} className="bg-soft-gray text-text-main px-8 py-4 rounded-2xl font-bold transition">Cancel</button>
                </div>
            </form>
        )}
      </Card>
    </div>
  );
}
