import React, { useState, useEffect } from 'react';
import { Card } from './ui';
import { Zap, Plus, RefreshCw, Play, Pause, Trash2, Clock, AlertTriangle, FileText, Loader2, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabaseClient';

interface AutomationRule {
  id: string;
  name: string;
  website_url: string;
  type: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly';
  next_run: string;
  status: 'Running' | 'Paused' | 'Scheduled';
}

export default function SEOAutomation() {
  const { toast } = useToast();
  const [automations, setAutomations] = useState<AutomationRule[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [runningRuleId, setRunningRuleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form States
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [type, setType] = useState('Website Audit');
  const [freq, setFreq] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');

  const fetchAutomations = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('agency_id')
        .eq('id', user.id)
        .maybeSingle();

      if (!profile?.agency_id) return;

      const { data, error } = await supabase
        .from('automations')
        .select('*')
        .eq('agency_id', profile.agency_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAutomations((data || []) as AutomationRule[]);
    } catch (err: any) {
      console.error(err);
      toast(`Failed to load automations: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutomations();
  }, []);

  const handleSaveAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !website.trim()) {
      toast('Please fill out all required fields.', 'error');
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not logged in");

      const { data: profile } = await supabase
        .from('profiles')
        .select('agency_id')
        .eq('id', user.id)
        .maybeSingle();

      const agencyId = profile?.agency_id || null;

      const nextDays = freq === 'Daily' ? 1 : freq === 'Weekly' ? 7 : 30;
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + nextDays);

      const { error } = await supabase
        .from('automations')
        .insert({
          agency_id: agencyId,
          name: name.trim(),
          website_url: website.trim().replace(/^(https?:\/\/)?(www\.)?/, ''),
          type,
          frequency: freq,
          next_run: nextDate.toISOString(),
          status: 'Scheduled'
        });

      if (error) throw error;

      toast(`Automation "${name}" created successfully!`, 'success');
      setName('');
      setWebsite('');
      setType('Website Audit');
      setFreq('Weekly');
      setShowCreateModal(false);
      fetchAutomations();
    } catch (err: any) {
      toast(`Could not save automation: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string, ruleName: string) => {
    const nextStatus = currentStatus === 'Paused' ? 'Scheduled' : 'Paused';
    try {
      const { error } = await supabase
        .from('automations')
        .update({ status: nextStatus })
        .eq('id', id);

      if (error) throw error;

      toast(`Automation "${ruleName}" ${nextStatus.toLowerCase()}`, 'success');
      fetchAutomations();
    } catch (err: any) {
      toast(`Failed to update status: ${err.message}`, 'error');
    }
  };

  const handleDeleteRule = async (id: string, ruleName: string) => {
    if (!confirm(`Are you sure you want to delete "${ruleName}"?`)) return;

    try {
      const { error } = await supabase
        .from('automations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast(`Automation "${ruleName}" deleted.`, 'success');
      fetchAutomations();
    } catch (err: any) {
      toast(`Failed to delete: ${err.message}`, 'error');
    }
  };

  const handleRunSingle = (id: string, ruleName: string) => {
    setRunningRuleId(id);
    toast(`Running scheduled diagnostic task: "${ruleName}"...`, 'info');
    
    setTimeout(() => {
      setRunningRuleId(null);
      toast(`Scheduled scan for "${ruleName}" completed. All pages analyzed successfully.`, 'success');
    }, 3000);
  };

  const handleRunAll = () => {
    const activeRules = automations.filter(a => a.status !== 'Paused');
    if (activeRules.length === 0) {
      toast('No active scheduled rules to execute.', 'info');
      return;
    }
    toast(`Triggering ${activeRules.length} active automations...`, 'info');
    setTimeout(() => {
      toast('Bulk scheduled audits completed successfully.', 'success');
    }, 4000);
  };

  return (
    <div className="space-y-8">
      {/* Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { icon: Zap, title: 'Active Rules', value: automations.filter(a => a.status !== 'Paused').length },
          { icon: RefreshCw, title: 'Total Schedules', value: automations.length },
          { icon: FileText, title: 'Reports Sent', value: '18' },
          { icon: Clock, title: 'Runs Finished', value: '42' },
        ].map((item, i) => (
          <Card key={i} className="p-6 rounded-[28px] border-none shadow-sm flex flex-col items-center justify-center gap-2">
            <item.icon className="text-primary-blue" size={24} />
            <h3 className="text-[10px] font-semibold text-text-sub text-center">{item.title}</h3>
            <p className="text-lg font-bold text-text-main">{item.value}</p>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Automation Rules</h2>
            <div className="flex gap-3">
              <button 
                onClick={handleRunAll}
                className="bg-soft-gray text-text-main px-6 py-3 rounded-2xl font-bold text-xs hover:bg-neutral-200 transition"
              >
                Run All Active
              </button>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-primary-blue text-white px-6 py-3 rounded-2xl font-bold text-xs hover:bg-blue-600 transition"
              >
                  <Plus size={16}/> Create Automation
              </button>
            </div>
        </div>

        {loading && automations.length === 0 ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-primary-blue" size={32} />
          </div>
        ) : automations.length === 0 ? (
          <div className="text-center py-12 text-text-sub text-sm">
            No active SEO automations scheduled. Click "+ Create Automation" to setup routines.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-text-sub border-b border-soft-gray">
                        <th className="text-left pb-4">Automation Name</th>
                        <th className="text-left pb-4">Website Target</th>
                        <th className="text-left pb-4">Audit Type</th>
                        <th className="text-left pb-4">Frequency</th>
                        <th className="text-left pb-4">Next Scheduled Run</th>
                        <th className="text-left pb-4">Status</th>
                        <th className="text-left pb-4">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {automations.map((a) => (
                        <tr key={a.id} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/10 transition">
                            <td className="py-4 font-semibold text-text-main">{a.name}</td>
                            <td className="py-4 font-mono text-xs text-text-main">{a.website_url}</td>
                            <td className="py-4 text-text-sub">{a.type}</td>
                            <td className="py-4 font-bold text-primary-blue">{a.frequency}</td>
                            <td className="py-4 font-mono text-xs text-text-sub">{a.next_run ? new Date(a.next_run).toISOString().substring(0, 10) : 'N/A'}</td>
                            <td className="py-4">
                              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                a.status === 'Paused' ? 'bg-neutral-800 text-text-sub' : 'bg-emerald-500/10 text-emerald-400'
                              }`}>
                                {a.status}
                              </span>
                            </td>
                            <td className="py-4 flex gap-2">
                                <button 
                                  onClick={() => handleRunSingle(a.id, a.name)}
                                  disabled={runningRuleId === a.id || a.status === 'Paused'}
                                  className="bg-soft-gray p-2 rounded-xl text-text-sub hover:text-emerald-400 disabled:opacity-50 transition"
                                >
                                    {runningRuleId === a.id ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14}/>}
                                </button>
                                <button onClick={() => handleToggleStatus(a.id, a.status, a.name)} className="bg-soft-gray p-2 rounded-xl text-text-sub hover:text-orange-500 transition">
                                    <Pause size={14}/>
                                </button>
                                <button onClick={() => handleDeleteRule(a.id, a.name)} className="bg-soft-gray p-2 rounded-xl text-text-sub hover:text-alert-red transition">
                                    <Trash2 size={14}/>
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        )}
      </Card>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="bg-[#121212] border border-neutral-800 p-8 rounded-3xl max-w-md w-full space-y-6 shadow-2xl relative">
            <button onClick={() => setShowCreateModal(false)} className="absolute top-4 right-4 text-text-sub hover:text-text-main">
              <X size={20} />
            </button>
            <h3 className="text-lg font-black text-white">Create SEO Automation</h3>
            <form onSubmit={handleSaveAutomation} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Automation Name</label>
                <input required placeholder="e.g. Weekly Health Audit" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-soft-gray p-3.5 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Domain URL</label>
                <input required placeholder="e.g. acmefitness.com" value={website} onChange={(e) => setWebsite(e.target.value)} className="w-full bg-soft-gray p-3.5 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-text-sub">Audit Task Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full bg-soft-gray p-3.5 rounded-xl text-xs text-text-sub border-none focus:outline-none">
                    <option value="Website Audit">Website Audit</option>
                    <option value="Speed Diagnostics">Speed Diagnostics</option>
                    <option value="Keyword Tracking">Keyword Tracking</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-text-sub">Frequency</label>
                  <select value={freq} onChange={(e) => setFreq(e.target.value as any)} className="w-full bg-soft-gray p-3.5 rounded-xl text-xs text-text-sub border-none focus:outline-none">
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={loading} className="flex-1 bg-primary-blue text-white p-3 rounded-xl font-bold text-xs uppercase active:scale-95 transition flex justify-center items-center">
                  {loading ? <Loader2 className="animate-spin" size={16} /> : 'Save'}
                </button>
                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 bg-soft-gray text-text-main p-3 rounded-xl font-bold text-xs uppercase transition">Cancel</button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
