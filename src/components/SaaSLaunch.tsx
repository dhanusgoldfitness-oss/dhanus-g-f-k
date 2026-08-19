import React, { useState, useEffect } from 'react';
import { Card } from './ui';
import { Target, Users, Megaphone, Settings, Plus, Play, Pause, Trash2, Save, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabaseClient';

interface Lead {
  id: string;
  name: string;
  email: string;
  source: string;
  status: 'New' | 'Contacted' | 'Demo Scheduled' | 'Converted' | 'Lost';
  date: string;
}

interface Campaign {
  id: string;
  name: string;
  channel: string;
  budget: number;
  leadsCount: number;
  status: 'Active' | 'Paused';
}

const DEFAULT_CAMPAIGNS: Campaign[] = [
  { id: '1', name: 'Kengeri Local SEO Outreach', channel: 'Direct Mail', budget: 15000, leadsCount: 42, status: 'Active' },
  { id: '2', name: 'Fitness Business Owners Ads', channel: 'Meta Ads', budget: 25000, leadsCount: 128, status: 'Active' },
  { id: '3', name: 'Organic SEO Growth Campaign', channel: 'Blog SEO', budget: 5000, leadsCount: 64, status: 'Active' },
];

export default function SaaSLaunch() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);

  // Leads state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadSource, setLeadSource] = useState('Google Search');
  const [showAddLeadForm, setShowAddLeadForm] = useState(false);

  // Campaigns state
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campName, setCampName] = useState('');
  const [campChannel, setCampChannel] = useState('Meta Ads');
  const [campBudget, setCampBudget] = useState(10000);
  const [showAddCampForm, setShowAddCampForm] = useState(false);

  // Pricing configuration
  const [basicPrice, setBasicPrice] = useState('1,999');
  const [premiumPrice, setPremiumPrice] = useState('4,999');
  const [agencyPrice, setAgencyPrice] = useState('9,999');

  const fetchLeadsAndCampaigns = async () => {
    setLoading(true);
    try {
      // 1. Fetch leads from database
      const { data: dbLeads, error: leadErr } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (leadErr) throw leadErr;

      const formattedLeads: Lead[] = (dbLeads || []).map((l: any) => ({
        id: l.id,
        name: l.full_name || 'Anonymous Lead',
        email: l.email || '',
        source: l.message?.replace('Source: ', '') || l.website_url || 'Direct',
        status: l.status === 'new' ? 'New' : l.status === 'contacted' ? 'Contacted' : l.status === 'converted' ? 'Converted' : 'New',
        date: l.created_at ? new Date(l.created_at).toISOString().substring(0, 10) : new Date().toISOString().substring(0, 10)
      }));
      setLeads(formattedLeads);

      // 2. Load Campaigns and Pricing configs
      const savedCamps = localStorage.getItem('dgf_saas_campaigns');
      if (savedCamps) setCampaigns(JSON.parse(savedCamps));
      else {
        localStorage.setItem('dgf_saas_campaigns', JSON.stringify(DEFAULT_CAMPAIGNS));
        setCampaigns(DEFAULT_CAMPAIGNS);
      }

      const savedPrices = localStorage.getItem('dgf_saas_prices');
      if (savedPrices) {
        const parsed = JSON.parse(savedPrices);
        setBasicPrice(parsed.basic || '1,999');
        setPremiumPrice(parsed.premium || '4,999');
        setAgencyPrice(parsed.agency || '9,999');
      }
    } catch (err: any) {
      console.error(err);
      toast(`Failed to load launch statistics: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadsAndCampaigns();
  }, []);

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim()) {
      toast('Please enter both lead name and email.', 'error');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('leads')
        .insert({
          full_name: leadName.trim(),
          email: leadEmail.trim(),
          message: `Source: ${leadSource}`,
          status: 'new'
        });

      if (error) throw error;

      toast(`Lead "${leadName}" added to database successfully!`, 'success');
      setLeadName('');
      setLeadEmail('');
      setShowAddLeadForm(false);
      fetchLeadsAndCampaigns();
    } catch (err: any) {
      toast(`Could not save lead: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName.trim()) {
      toast('Please enter a campaign name.', 'error');
      return;
    }
    const newCamp: Campaign = {
      id: Date.now().toString(),
      name: campName.trim(),
      channel: campChannel,
      budget: Number(campBudget) || 0,
      leadsCount: 0,
      status: 'Active',
    };
    const updated = [newCamp, ...campaigns];
    localStorage.setItem('dgf_saas_campaigns', JSON.stringify(updated));
    setCampaigns(updated);
    toast(`Campaign "${newCamp.name}" launched successfully!`, 'success');
    setCampName('');
    setCampBudget(10000);
    setShowAddCampForm(false);
  };

  const handleToggleCampaignStatus = (id: string) => {
    const updated = campaigns.map(c => {
      if (c.id === id) {
        const nextStatus = c.status === 'Active' ? 'Paused' : 'Active';
        toast(`Campaign "${c.name}" ${nextStatus.toLowerCase()} successfully!`, 'success');
        return { ...c, status: nextStatus as 'Active' | 'Paused' };
      }
      return c;
    });
    localStorage.setItem('dgf_saas_campaigns', JSON.stringify(updated));
    setCampaigns(updated);
  };

  const handleDeleteCampaign = (id: string, name: string) => {
    if (confirm(`Remove campaign "${name}"?`)) {
      const updated = campaigns.filter(c => c.id !== id);
      localStorage.setItem('dgf_saas_campaigns', JSON.stringify(updated));
      setCampaigns(updated);
      toast(`Campaign "${name}" removed.`, 'success');
    }
  };

  const handleSavePrices = (e: React.FormEvent) => {
    e.preventDefault();
    const prices = { basic: basicPrice, premium: premiumPrice, agency: agencyPrice };
    localStorage.setItem('dgf_saas_prices', JSON.stringify(prices));
    toast('SaaS pricing configurations updated successfully!', 'success');
  };

  const tabs = [
    { id: 'dashboard', name: 'Launch Dashboard', icon: Target },
    { id: 'leads', name: 'Leads Management', icon: Users },
    { id: 'campaigns', name: 'Campaigns', icon: Megaphone },
    { id: 'pricing', name: 'Pricing Tiers', icon: Settings },
  ];

  return (
    <div className="space-y-8">
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2.5 p-4 px-6 rounded-2xl font-bold transition whitespace-nowrap active:scale-[0.98] ${
              activeTab === tab.id ? 'bg-primary-blue text-white shadow-md' : 'bg-card text-text-sub hover:bg-soft-gray hover:text-text-main'
            }`}
          >
            <tab.icon size={18}/> {tab.name}
          </button>
        ))}
      </div>

      {/* Launch Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { title: 'Total Leads Generated', value: leads.length },
              { title: 'Active Campaigns', value: campaigns.filter(c => c.status === 'Active').length },
              { title: 'Total Ad Budget Allocation', value: `₹${campaigns.reduce((acc, c) => acc + c.budget, 0).toLocaleString()}` },
              { title: 'Conv. Rate (Paid Trial)', value: '8.4%' },
            ].map(item => (
              <Card key={item.title} className="p-6 rounded-[28px] border-none shadow-sm">
                <p className="text-text-sub text-xs font-semibold mb-1">{item.title}</p>
                <p className="text-2xl font-bold text-text-main">{item.value}</p>
              </Card>
            ))}
          </div>

          <Card className="p-8 rounded-[28px] border-none shadow-sm space-y-4 bg-gradient-to-r from-blue-950/15 to-transparent border border-blue-500/10">
            <h3 className="text-lg font-bold">SaaS Launch Checklist</h3>
            <div className="space-y-2 text-sm text-text-sub">
              <p className="flex items-center gap-2 text-emerald-400">✓ Set up API credentials & client integrations</p>
              <p className="flex items-center gap-2 text-emerald-400">✓ Seed trial accounts for local fitness businesses</p>
              <p className="flex items-center gap-2 text-emerald-400">✓ Configure white-label custom domain mapping</p>
              <p className="flex items-center gap-2 text-primary-blue animate-pulse">→ Launch localized Kengeri SEO lead outreach campaign</p>
            </div>
          </Card>
        </div>
      )}

      {/* Leads Management */}
      {activeTab === 'leads' && (
        <Card className="p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold">Leads Registry</h3>
            <button 
              onClick={() => setShowAddLeadForm(!showAddLeadForm)} 
              className="bg-primary-blue text-white px-5 py-3 rounded-xl font-bold text-xs active:scale-95 transition"
            >
              {showAddLeadForm ? 'Cancel' : '+ Add Lead'}
            </button>
          </div>

          {showAddLeadForm && (
            <form onSubmit={handleAddLead} className="p-5 bg-soft-gray/30 rounded-2xl border border-soft-gray/50 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Lead Name</label>
                <input required placeholder="Name" value={leadName} onChange={(e) => setLeadName(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Lead Email</label>
                <input required type="email" placeholder="Email" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Channel Source</label>
                <select value={leadSource} onChange={(e) => setLeadSource(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-sub border-none focus:outline-none">
                  <option value="Google Search">Google Maps Search</option>
                  <option value="Meta Ads">Facebook/Instagram Ad</option>
                  <option value="Direct Outreach">Direct Outreach</option>
                  <option value="Referral">Word of Mouth</option>
                </select>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-primary-blue text-white p-3 rounded-xl font-bold text-xs uppercase transition active:scale-95 flex justify-center items-center">
                {loading ? <Loader2 className="animate-spin" size={14} /> : 'Save Lead'}
              </button>
            </form>
          )}

          {loading && leads.length === 0 ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary-blue" size={32} />
            </div>
          ) : leads.length === 0 ? (
            <div className="text-center py-12 text-text-sub text-sm">
              No outreach leads registered yet. Click "+ Add Lead" to record prospects.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-text-sub border-b border-soft-gray">
                    <th className="text-left pb-4">Date</th>
                    <th className="text-left pb-4">Name</th>
                    <th className="text-left pb-4">Email</th>
                    <th className="text-left pb-4">Source</th>
                    <th className="text-left pb-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map(lead => (
                    <tr key={lead.id} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/20 transition">
                      <td className="py-4 font-mono text-xs text-text-sub">{lead.date}</td>
                      <td className="py-4 font-semibold text-text-main">{lead.name}</td>
                      <td className="py-4 text-text-sub">{lead.email}</td>
                      <td className="py-4 text-text-sub">{lead.source}</td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide ${
                          lead.status === 'Converted' ? 'bg-emerald-500/10 text-emerald-400' : 
                          lead.status === 'Demo Scheduled' ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {lead.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Campaigns Management */}
      {activeTab === 'campaigns' && (
        <Card className="p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold">Ad Campaigns</h3>
            <button 
              onClick={() => setShowAddCampForm(!showAddCampForm)} 
              className="bg-primary-blue text-white px-5 py-3 rounded-xl font-bold text-xs active:scale-95 transition"
            >
              {showAddCampForm ? 'Cancel' : '+ New Campaign'}
            </button>
          </div>

          {showAddCampForm && (
            <form onSubmit={handleAddCampaign} className="p-5 bg-soft-gray/30 rounded-2xl border border-soft-gray/50 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Campaign Name</label>
                <input required placeholder="Name" value={campName} onChange={(e) => setCampName(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Medium / Channel</label>
                <select value={campChannel} onChange={(e) => setCampChannel(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-sub border-none focus:outline-none">
                  <option value="Direct Mail">Direct Mail Outreach</option>
                  <option value="Meta Ads">Meta Business Center Ads</option>
                  <option value="Google Ads">Google Maps Local Search Ads</option>
                  <option value="Blog SEO">Blog / Organic SEO Content</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Budget (INR)</label>
                <input required type="number" placeholder="Budget" value={campBudget} onChange={(e) => setCampBudget(Number(e.target.value))} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <button type="submit" className="w-full bg-primary-blue text-white p-3 rounded-xl font-bold text-xs uppercase transition active:scale-95">Launch</button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-text-sub border-b border-soft-gray">
                  <th className="text-left pb-4">Campaign</th>
                  <th className="text-left pb-4">Channel</th>
                  <th className="text-left pb-4">Budget</th>
                  <th className="text-left pb-4">Leads</th>
                  <th className="text-left pb-4">Status</th>
                  <th className="text-left pb-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(camp => (
                  <tr key={camp.id} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/20 transition">
                    <td className="py-4 font-semibold text-text-main">{camp.name}</td>
                    <td className="py-4 text-text-sub">{camp.channel}</td>
                    <td className="py-4 font-mono text-xs">₹{camp.budget.toLocaleString()}</td>
                    <td className="py-4 font-mono font-bold text-primary-blue">{camp.leadsCount}</td>
                    <td className="py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                        camp.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-neutral-800 text-text-sub'
                      }`}>
                        {camp.status}
                      </span>
                    </td>
                    <td className="py-4 flex gap-2">
                      <button onClick={() => handleToggleCampaignStatus(camp.id)} className="bg-soft-gray p-2 rounded-xl text-text-sub hover:text-primary-blue transition">
                        {camp.status === 'Active' ? <Pause size={14}/> : <Play size={14}/>}
                      </button>
                      <button onClick={() => handleDeleteCampaign(camp.id, camp.name)} className="bg-soft-gray p-2 rounded-xl text-text-sub hover:text-alert-red transition">
                        <Trash2 size={14}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pricing Tiers configuration */}
      {activeTab === 'pricing' && (
        <Card className="p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="border-b border-soft-gray pb-3">
            <h3 className="text-xl font-bold">Configure Subscription Pricing Tiers</h3>
            <p className="text-xs text-text-sub mt-0.5">Customize the localized pricing models displayed to clients on onboarding checkout pages.</p>
          </div>

          <form onSubmit={handleSavePrices} className="space-y-6 max-w-xl">
            <div className="space-y-4">
              <div className="flex gap-4 items-center">
                <label className="w-32 text-xs font-semibold text-text-sub">Basic Plan (₹)</label>
                <input value={basicPrice} onChange={(e) => setBasicPrice(e.target.value)} className="p-3 bg-soft-gray rounded-xl border-none text-sm text-text-main w-full font-mono font-bold" placeholder="1,999"/>
              </div>
              <div className="flex gap-4 items-center">
                <label className="w-32 text-xs font-semibold text-text-sub">Premium Plan (₹)</label>
                <input value={premiumPrice} onChange={(e) => setPremiumPrice(e.target.value)} className="p-3 bg-soft-gray rounded-xl border-none text-sm text-text-main w-full font-mono font-bold" placeholder="4,999"/>
              </div>
              <div className="flex gap-4 items-center">
                <label className="w-32 text-xs font-semibold text-text-sub">Agency Plan (₹)</label>
                <input value={agencyPrice} onChange={(e) => setAgencyPrice(e.target.value)} className="p-3 bg-soft-gray rounded-xl border-none text-sm text-text-main w-full font-mono font-bold" placeholder="9,999"/>
              </div>
            </div>

            <button type="submit" className="bg-primary-blue text-white p-4 px-8 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition active:scale-[0.98]">
              <Save size={16} /> Save Price Config
            </button>
          </form>
        </Card>
      )}
    </div>
  );
}
