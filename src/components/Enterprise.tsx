import React, { useState, useEffect } from 'react';
import { Card } from './ui';
import { LayoutDashboard, ShoppingBag, Key, Network, Users, Plus, ShieldCheck, RefreshCw, Trash2, KeyRound } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface ApiKey {
  id: string;
  name: string;
  token: string;
  createdAt: string;
  status: 'Active' | 'Revoked';
}

interface EnterpriseClient {
  id: string;
  company: string;
  domain: string;
  monthlyQueries: number;
  limitQueries: number;
  status: 'Active' | 'Suspended';
}

const DEFAULT_KEYS: ApiKey[] = [
  { id: '1', name: 'Production Backend Server', token: 'dgf_live_8f3e2b9c7a6d5c4b3a', createdAt: '2026-07-10', status: 'Active' },
  { id: '2', name: 'Dev Staging Environment', token: 'dgf_staging_1a2b3c4d5e6f7g8h9i', createdAt: '2026-08-01', status: 'Active' }
];

const DEFAULT_CLIENTS: EnterpriseClient[] = [
  { id: '1', company: 'FitCorp International', domain: 'fitcorp-global.com', monthlyQueries: 14520, limitQueries: 50000, status: 'Active' },
  { id: '2', company: 'Zenith Health Clubs', domain: 'zenithhealth.in', monthlyQueries: 8900, limitQueries: 20000, status: 'Active' },
  { id: '3', company: 'Alpha Fitness Group', domain: 'alphafitness.ae', monthlyQueries: 24500, limitQueries: 25000, status: 'Active' }
];

export default function Enterprise() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');

  // API state
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [showAddKeyForm, setShowAddKeyForm] = useState(false);

  // Clients state
  const [entClients, setEntClients] = useState<EnterpriseClient[]>([]);
  const [newClientCompany, setNewClientCompany] = useState('');
  const [newClientDomain, setNewClientDomain] = useState('');
  const [newClientLimit, setNewClientLimit] = useState(25000);
  const [showAddClientForm, setShowAddClientForm] = useState(false);

  // Integrations state
  const [slackActive, setSlackActive] = useState(true);
  const [hubspotActive, setHubspotActive] = useState(false);
  const [salesforceActive, setSalesforceActive] = useState(false);

  useEffect(() => {
    const savedKeys = localStorage.getItem('dgf_enterprise_keys');
    if (savedKeys) setApiKeys(JSON.parse(savedKeys));
    else {
      localStorage.setItem('dgf_enterprise_keys', JSON.stringify(DEFAULT_KEYS));
      setApiKeys(DEFAULT_KEYS);
    }

    const savedClients = localStorage.getItem('dgf_enterprise_clients');
    if (savedClients) setEntClients(JSON.parse(savedClients));
    else {
      localStorage.setItem('dgf_enterprise_clients', JSON.stringify(DEFAULT_CLIENTS));
      setEntClients(DEFAULT_CLIENTS);
    }

    const savedIntegrations = localStorage.getItem('dgf_enterprise_integrations');
    if (savedIntegrations) {
      const parsed = JSON.parse(savedIntegrations);
      setSlackActive(parsed.slack ?? true);
      setHubspotActive(parsed.hubspot ?? false);
      setSalesforceActive(parsed.salesforce ?? false);
    }
  }, []);

  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) {
      toast('Please enter a descriptive key name.', 'error');
      return;
    }
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let keyString = 'dgf_live_';
    for (let i = 0; i < 18; i++) {
      keyString += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const newKey: ApiKey = {
      id: Date.now().toString(),
      name: newKeyName.trim(),
      token: keyString,
      createdAt: new Date().toISOString().substring(0, 10),
      status: 'Active'
    };
    const updated = [newKey, ...apiKeys];
    localStorage.setItem('dgf_enterprise_keys', JSON.stringify(updated));
    setApiKeys(updated);
    toast(`API token "${newKey.name}" generated successfully!`, 'success');
    setNewKeyName('');
    setShowAddKeyForm(false);
  };

  const handleRevokeKey = (id: string, name: string) => {
    if (confirm(`Are you sure you want to revoke key "${name}"?`)) {
      const updated = apiKeys.filter(k => k.id !== id);
      localStorage.setItem('dgf_enterprise_keys', JSON.stringify(updated));
      setApiKeys(updated);
      toast(`API token "${name}" revoked.`, 'success');
    }
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientCompany.trim() || !newClientDomain.trim()) {
      toast('Please enter both client company name and domain.', 'error');
      return;
    }
    const newClient: EnterpriseClient = {
      id: Date.now().toString(),
      company: newClientCompany.trim(),
      domain: newClientDomain.trim(),
      monthlyQueries: 0,
      limitQueries: Number(newClientLimit) || 25000,
      status: 'Active'
    };
    const updated = [newClient, ...entClients];
    localStorage.setItem('dgf_enterprise_clients', JSON.stringify(updated));
    setEntClients(updated);
    toast(`Enterprise account for "${newClient.company}" created successfully!`, 'success');
    setNewClientCompany('');
    setNewClientDomain('');
    setNewClientLimit(25000);
    setShowAddClientForm(false);
  };

  const handleToggleIntegration = (name: string, active: boolean, setter: (v: boolean) => void) => {
    setter(active);
    const integrations = {
      slack: name === 'slack' ? active : slackActive,
      hubspot: name === 'hubspot' ? active : hubspotActive,
      salesforce: name === 'salesforce' ? active : salesforceActive
    };
    localStorage.setItem('dgf_enterprise_integrations', JSON.stringify(integrations));
    toast(`${name.toUpperCase()} integration status updated successfully!`, 'success');
  };

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', name: 'Marketplace', icon: ShoppingBag },
    { id: 'clients', name: 'Enterprise Clients', icon: Users },
    { id: 'api', name: 'API Access', icon: Key },
    { id: 'integrations', name: 'Integrations', icon: Network },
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

      {/* Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            { title: 'Enterprise Clients', value: entClients.length },
            { title: 'Marketplace Add-ons', value: '15' },
            { title: 'API Queries (Monthly)', value: `${(entClients.reduce((acc, c) => acc + c.monthlyQueries, 0) / 1000).toFixed(1)}k` },
            { title: 'White Label Domains', value: '8' },
            { title: 'Total Projected MRR', value: `₹${(entClients.length * 45000).toLocaleString()}` },
          ].map(item => (
            <Card key={item.title} className="p-6 rounded-[28px] border-none shadow-sm">
              <p className="text-text-sub text-xs font-semibold mb-1">{item.title}</p>
              <p className="text-2xl font-bold text-text-main">{item.value}</p>
            </Card>
          ))}
        </div>
      )}
      
      {/* Marketplace */}
      {activeTab === 'marketplace' && (
        <div className="space-y-6">
          <h3 className="text-lg font-bold">Available Enterprise Extensions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Core SEO Web Crawler Engine', price: '₹9,999/mo', desc: 'Allows deep multi-level sitemap audits and internal linking health index calculations.' },
              { name: 'Gemini 2.5 Advanced Recommendation Pack', price: '₹14,999/mo', desc: 'Unlock business recommendations direct from premium Gemini LLM endpoints.' },
              { name: 'WhatsApp API Notifications Bridge', price: '₹5,999/mo', desc: 'Automatically send completed audit reports PDF direct to clients WhatsApp.' }
            ].map(item => (
              <Card key={item.name} className="p-6 rounded-[28px] border-none shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <h4 className="font-bold text-base text-text-main">{item.name}</h4>
                  <p className="text-text-sub text-xs leading-relaxed">{item.desc}</p>
                </div>
                <div className="space-y-3 pt-4 border-t border-soft-gray">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-sm font-bold text-primary-blue">{item.price}</span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-2 py-0.5 rounded-full">Active</span>
                  </div>
                  <button onClick={() => toast(`${item.name} is already provisioned on your enterprise account.`, 'info')} className="w-full bg-soft-gray p-3 rounded-xl font-bold text-xs text-text-main hover:bg-neutral-800/10 active:scale-95 transition">Configure</button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Enterprise Clients */}
      {activeTab === 'clients' && (
        <Card className="p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold">Enterprise Client Accounts</h3>
            <button 
              onClick={() => setShowAddClientForm(!showAddClientForm)} 
              className="bg-primary-blue text-white px-5 py-3 rounded-xl font-bold text-xs active:scale-95 transition"
            >
              {showAddClientForm ? 'Cancel' : '+ Add Client'}
            </button>
          </div>

          {showAddClientForm && (
            <form onSubmit={handleAddClient} className="p-5 bg-soft-gray/30 rounded-2xl border border-soft-gray/50 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Company Name</label>
                <input required placeholder="Name" value={newClientCompany} onChange={(e) => setNewClientCompany(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Target Domain</label>
                <input required placeholder="domain.com" value={newClientDomain} onChange={(e) => setNewClientDomain(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Query Limit</label>
                <input required type="number" placeholder="Queries/mo" value={newClientLimit} onChange={(e) => setNewClientLimit(Number(e.target.value))} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <button type="submit" className="w-full bg-primary-blue text-white p-3 rounded-xl font-bold text-xs uppercase transition active:scale-95">Save Client</button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-text-sub border-b border-soft-gray">
                  <th className="text-left pb-4">Company</th>
                  <th className="text-left pb-4">Domain</th>
                  <th className="text-left pb-4">Monthly Usage</th>
                  <th className="text-left pb-4">API Limit</th>
                  <th className="text-left pb-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {entClients.map(client => (
                  <tr key={client.id} className="border-b border-soft-gray last:border-none hover:bg-soft-gray/20 transition">
                    <td className="py-4 font-semibold">{client.company}</td>
                    <td className="py-4 font-mono text-xs">{client.domain}</td>
                    <td className="py-4 font-mono text-xs">{client.monthlyQueries.toLocaleString()}</td>
                    <td className="py-4 font-mono text-xs text-text-sub">{client.limitQueries.toLocaleString()}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        client.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {client.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* API Access Key generation */}
      {activeTab === 'api' && (
        <Card className="p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold">Developer API access keys</h3>
              <p className="text-xs text-text-sub mt-0.5">Generate production integration tokens to query DGF SEO diagnostic engines via backend curls.</p>
            </div>
            <button 
              onClick={() => setShowAddKeyForm(!showAddKeyForm)} 
              className="bg-primary-blue text-white px-5 py-3 rounded-xl font-bold text-xs active:scale-95 transition"
            >
              {showAddKeyForm ? 'Cancel' : '+ Generate Key'}
            </button>
          </div>

          {showAddKeyForm && (
            <form onSubmit={handleGenerateKey} className="p-5 bg-soft-gray/30 rounded-2xl border border-soft-gray/50 flex gap-4 items-end max-w-xl">
              <div className="space-y-1 flex-1">
                <label className="text-[10px] uppercase font-bold text-text-sub">Key Name / Description</label>
                <input required placeholder="e.g. Lambda Analytics Sync" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} className="w-full bg-soft-gray p-3 rounded-xl text-xs text-text-main border-none focus:outline-none"/>
              </div>
              <button type="submit" className="bg-primary-blue text-white p-3 px-6 rounded-xl font-bold text-xs uppercase transition active:scale-95">Generate</button>
            </form>
          )}

          <div className="space-y-4">
            {apiKeys.map(key => (
              <div key={key.id} className="flex justify-between items-center p-4 bg-soft-gray/30 rounded-2xl border border-soft-gray/25">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-text-main">{key.name}</span>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-bold px-1.5 py-0.5 rounded">Active</span>
                  </div>
                  <p className="font-mono text-xs text-text-sub select-all">{key.token}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-text-sub font-mono">Issued: {key.createdAt}</span>
                  <button onClick={() => handleRevokeKey(key.id, key.name)} className="bg-red-500/5 hover:bg-red-500/10 text-red-500 p-2.5 rounded-xl border border-red-500/10 transition">
                    <Trash2 size={14}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Integrations toggles */}
      {activeTab === 'integrations' && (
        <Card className="p-8 rounded-[28px] border-none shadow-sm space-y-6">
          <div className="border-b border-soft-gray pb-3">
            <h3 className="text-xl font-bold">Partner System Integrations</h3>
            <p className="text-xs text-text-sub mt-0.5">Toggle live sync triggers to send metrics or report events directly to other core enterprise backends.</p>
          </div>

          <div className="space-y-4 max-w-xl">
            {[
              { id: 'slack', name: 'Slack Webhook Alerts', active: slackActive, setter: setSlackActive, desc: 'Send daily audit summary cards directly to your Slack #seo-notifications channel.' },
              { id: 'hubspot', name: 'HubSpot CRM Sync', active: hubspotActive, setter: setHubspotActive, desc: 'Auto-sync generated leads and contact records to your HubSpot Contacts list.' },
              { id: 'salesforce', name: 'Salesforce Partner Cloud', active: salesforceActive, setter: setSalesforceActive, desc: 'Publish enterprise contract usage logs directly to account pipelines.' }
            ].map(item => (
              <div key={item.id} className="flex justify-between items-center p-4 bg-soft-gray/30 rounded-2xl border border-soft-gray/20">
                <div className="space-y-0.5 max-w-md">
                  <h4 className="text-sm font-bold text-text-main">{item.name}</h4>
                  <p className="text-[10px] text-text-sub leading-normal">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleIntegration(item.id, !item.active, item.setter)}
                  className={`w-12 h-7 rounded-full transition-colors relative flex items-center shrink-0 ${item.active ? 'bg-primary-blue' : 'bg-neutral-800'}`}
                >
                  <span className={`w-5 h-5 rounded-full bg-white shadow-md absolute transition-transform ${item.active ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
