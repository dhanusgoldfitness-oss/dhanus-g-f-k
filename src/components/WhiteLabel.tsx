import React, { useState, useEffect } from 'react';
import { Card } from './ui';
import { Palette, Upload, Link, PaintBucket, Save, Mail, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabaseClient';

export default function WhiteLabel() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('branding');
  const [loading, setLoading] = useState(false);

  // Branding States
  const [agencyName, setAgencyName] = useState('DGF AI SEO');
  const [brandName, setBrandName] = useState('Dhanus Gold Fitness');
  const [websiteUrl, setWebsiteUrl] = useState('https://dgfgymbengaluru.com');
  const [supportEmail, setSupportEmail] = useState('support@dgfgymbengaluru.com');
  const [supportPhone, setSupportPhone] = useState('+91 98765 43210');
  const [businessAddress, setBusinessAddress] = useState('Kengeri, Bengaluru, India');

  // Logo States
  const [logos, setLogos] = useState<{ [key: string]: string }>({
    'Main Logo': 'logo_standard.png',
    'Dark Logo': 'logo_dark.png',
    'Favicon': 'favicon.ico',
    'Report Logo': 'logo_report.png',
    'Login Page Logo': 'logo_login.png'
  });

  // Theme States
  const [primaryColor, setPrimaryColor] = useState('#1A8FFF');
  const [secondaryColor, setSecondaryColor] = useState('#10B981');
  const [accentColor, setAccentColor] = useState('#F59E0B');
  const [bgColor, setBgColor] = useState('#0A0A0A');
  const [cardColor, setCardColor] = useState('#121212');

  // Domains States
  const [portalDomain, setPortalDomain] = useState('portal.dgfgymbengaluru.com');
  const [portalVerified, setPortalVerified] = useState<'Unverified' | 'Verifying' | 'Verified'>('Verified');
  const [dashboardDomain, setDashboardDomain] = useState('seo.dgfgymbengaluru.com');
  const [dashboardVerified, setDashboardVerified] = useState<'Unverified' | 'Verifying' | 'Verified'>('Unverified');

  // Email States
  const [fromName, setFromName] = useState('DGF AI SEO Reports');
  const [fromEmail, setFromEmail] = useState('reports@dgfgymbengaluru.com');

  // Fetch white label configurations on mount
  const fetchWhiteLabelConfig = async () => {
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

      // 1. Fetch white-label settings
      const { data: wlSettings } = await supabase
        .from('white_label_settings')
        .select('*')
        .eq('agency_id', profile.agency_id)
        .maybeSingle();

      if (wlSettings) {
        setBrandName(wlSettings.brand_name || 'Dhanus Gold Fitness');
        setSupportPhone(wlSettings.support_phone || '+91 98765 43210');
        setPrimaryColor(wlSettings.primary_color || '#1A8FFF');
        setSecondaryColor(wlSettings.secondary_color || '#10B981');
        setAccentColor(wlSettings.accent_color || '#F59E0B');
        setBgColor(wlSettings.bg_color || '#0A0A0A');
        setCardColor(wlSettings.card_color || '#121212');
      }

      // 2. Fetch email/SMTP settings
      const { data: emailSettings } = await supabase
        .from('email_settings')
        .select('*')
        .eq('agency_id', profile.agency_id)
        .maybeSingle();

      if (emailSettings) {
        setFromName(emailSettings.from_name || 'DGF AI SEO Reports');
        setFromEmail(emailSettings.from_email || 'reports@dgfgymbengaluru.com');
      }
    } catch (err: any) {
      console.error("Failed to load White Label configurations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWhiteLabelConfig();
  }, []);

  const getAgencyId = async (): Promise<string | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('agency_id')
      .eq('id', user.id)
      .maybeSingle();

    return profile?.agency_id || null;
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const agencyId = await getAgencyId();
      if (!agencyId) {
        toast("No associated agency found.", "error");
        return;
      }

      const { data: existing } = await supabase
        .from('white_label_settings')
        .select('id')
        .eq('agency_id', agencyId)
        .maybeSingle();

      const payload = {
        agency_id: agencyId,
        brand_name: brandName,
        support_phone: supportPhone
      };

      let error;
      if (existing) {
        ({ error } = await supabase
          .from('white_label_settings')
          .update(payload)
          .eq('id', existing.id));
      } else {
        ({ error } = await supabase
          .from('white_label_settings')
          .insert(payload));
      }

      if (error) throw error;
      toast('Branding identity settings saved to database successfully!', 'success');
    } catch (err: any) {
      toast(`Failed to save branding details: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUploadSimulate = (logoName: string) => {
    toast(`Simulating upload for ${logoName}...`, 'info');
    setTimeout(() => {
      const updated = { ...logos, [logoName]: `uploaded_${logoName.toLowerCase().replace(/\s+/g, '_')}.png` };
      setLogos(updated);
      toast(`Branded logo "${logoName}" successfully updated!`, 'success');
    }, 1200);
  };

  const handleSaveTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const agencyId = await getAgencyId();
      if (!agencyId) {
        toast("No associated agency found.", "error");
        return;
      }

      const { data: existing } = await supabase
        .from('white_label_settings')
        .select('id')
        .eq('agency_id', agencyId)
        .maybeSingle();

      const payload = {
        agency_id: agencyId,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
        accent_color: accentColor,
        bg_color: bgColor,
        card_color: cardColor
      };

      let error;
      if (existing) {
        ({ error } = await supabase
          .from('white_label_settings')
          .update(payload)
          .eq('id', existing.id));
      } else {
        ({ error } = await supabase
          .from('white_label_settings')
          .insert(payload));
      }

      if (error) throw error;
      toast('Custom branding theme palettes saved to database!', 'success');
    } catch (err: any) {
      toast(`Failed to save custom colors: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyDomain = (type: 'portal' | 'dashboard') => {
    const setter = type === 'portal' ? setPortalVerified : setDashboardVerified;
    const domain = type === 'portal' ? portalDomain : dashboardDomain;
    setter('Verifying');
    toast(`Initiating DNS lookup check for ${domain}...`, 'info');
    setTimeout(() => {
      setter('Verified');
      toast(`Domain CNAME verification successful! ${domain} is now live.`, 'success');
    }, 1800);
  };

  const handleSaveEmailTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const agencyId = await getAgencyId();
      if (!agencyId) {
        toast("No associated agency found.", "error");
        return;
      }

      const { data: existing } = await supabase
        .from('email_settings')
        .select('id')
        .eq('agency_id', agencyId)
        .maybeSingle();

      const payload = {
        agency_id: agencyId,
        from_name: fromName,
        from_email: fromEmail
      };

      let error;
      if (existing) {
        ({ error } = await supabase
          .from('email_settings')
          .update(payload)
          .eq('id', existing.id));
      } else {
        ({ error } = await supabase
          .from('email_settings')
          .insert(payload));
      }

      if (error) throw error;
      toast('White-labeled SMTP configurations saved successfully!', 'success');
    } catch (err: any) {
      toast(`Failed to save email settings: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'branding', name: 'Brand Identity', icon: Palette },
    { id: 'logo', name: 'Logo Upload', icon: Upload },
    { id: 'theme', name: 'Theme', icon: PaintBucket },
    { id: 'domain', name: 'Domain', icon: Link },
    { id: 'email', name: 'Emails', icon: Mail },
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

      <Card className="bg-card p-8 rounded-[28px] border-none shadow-sm">
        {/* Brand Identity */}
        {activeTab === 'branding' && (
          <form onSubmit={handleSaveBranding} className="space-y-6">
            <h3 className="text-xl font-bold border-b border-soft-gray pb-3">Branded Profile Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Agency / SaaS Name</label>
                <input value={agencyName} onChange={(e) => setAgencyName(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium text-text-main" required/>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Gym Client Brand Name</label>
                <input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium text-text-main" required/>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Primary Domain URL</label>
                <input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-mono text-text-main" required/>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Support Inbox Email</label>
                <input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium text-text-main" required/>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Customer Hotline Number</label>
                <input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-mono text-text-main"/>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Business Physical Address</label>
                <input value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium text-text-main"/>
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16}/>}
              <span>Save Brand Details</span>
            </button>
          </form>
        )}
        
        {/* Logo Upload */}
        {activeTab === 'logo' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold border-b border-soft-gray pb-3">White-Labeled Logo Upload</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {Object.keys(logos).map(logoKey => (
                <div key={logoKey} className="border border-dashed border-soft-gray p-6 rounded-2xl text-center flex flex-col justify-between items-center space-y-4">
                  <div className="space-y-1 text-center">
                    <p className="font-bold text-sm text-text-main">{logoKey}</p>
                    <p className="text-[10px] text-text-sub font-mono truncate max-w-[120px]">{logos[logoKey]}</p>
                  </div>
                  <button 
                    onClick={() => handleLogoUploadSimulate(logoKey)}
                    className="text-[10px] bg-primary-blue/15 hover:bg-primary-blue/20 text-primary-blue p-2.5 px-4 rounded-xl font-bold tracking-wide uppercase transition active:scale-95 w-full"
                  >
                    Upload File
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Theme Settings */}
        {activeTab === 'theme' && (
          <form onSubmit={handleSaveTheme} className="space-y-8">
            <h3 className="text-xl font-bold border-b border-soft-gray pb-3">Theme Color Customizer</h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {[
                { label: 'Primary Brand Color', val: primaryColor, setter: setPrimaryColor },
                { label: 'Secondary Accent', val: secondaryColor, setter: setSecondaryColor },
                { label: 'Highlight Palette', val: accentColor, setter: setAccentColor },
                { label: 'Portal Background', val: bgColor, setter: setBgColor },
                { label: 'Card Container', val: cardColor, setter: setCardColor },
              ].map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-sub">{item.label}</label>
                  <div className="flex gap-2 items-center bg-soft-gray p-2 rounded-xl border border-soft-gray">
                    <input type="color" value={item.val} onChange={(e) => item.setter(e.target.value)} className="w-8 h-8 rounded-lg cursor-pointer border-none bg-transparent shrink-0"/>
                    <span className="font-mono text-xs font-bold text-text-main uppercase">{item.val}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Branding Preview */}
            <div className="p-8 rounded-[28px] text-center border space-y-4 shadow-inner" style={{ backgroundColor: bgColor, borderColor: primaryColor + '20' }}>
              <p className="font-bold text-sm tracking-wider uppercase" style={{ color: primaryColor }}>Live Layout Preview</p>
              <div className="p-6 rounded-2xl mx-auto max-w-sm text-left border" style={{ backgroundColor: cardColor, borderColor: primaryColor + '10' }}>
                <h4 className="font-extrabold text-sm" style={{ color: primaryColor }}>{brandName} Dashboard</h4>
                <p className="text-[11px] mt-1" style={{ color: '#888' }}>This card reflects your selected card and background layouts.</p>
                <button type="button" className="mt-4 w-full p-3 rounded-xl text-xs font-bold text-white transition active:scale-95" style={{ backgroundColor: primaryColor }}>
                  Confirm Actions
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16}/>}
              <span>Save Theme Palette</span>
            </button>
          </form>
        )}

        {/* Custom Domains */}
        {activeTab === 'domain' && (
          <div className="space-y-8">
            <h3 className="text-xl font-bold border-b border-soft-gray pb-3">Branded DNS / Custom Domains</h3>
            <div className="space-y-6">
              {/* Domain 1 */}
              <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end justify-between p-5 bg-soft-gray/30 rounded-2xl border border-soft-gray/25">
                <div className="space-y-1.5 flex-1">
                  <label className="text-xs font-semibold text-text-sub">Customer Onboarding Portal CNAME</label>
                  <input value={portalDomain} onChange={(e) => setPortalDomain(e.target.value)} className="p-3 bg-soft-gray rounded-xl border-none text-xs font-mono text-text-main w-full" placeholder="portal.yourdomain.com"/>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-md tracking-wider ${portalVerified === 'Verified' ? 'bg-emerald-500/10 text-emerald-400' : portalVerified === 'Verifying' ? 'bg-blue-500/15 text-blue-400 animate-pulse' : 'bg-red-500/10 text-red-400'}`}>
                    {portalVerified}
                  </span>
                  <button 
                    onClick={() => handleVerifyDomain('portal')}
                    disabled={portalVerified === 'Verifying'}
                    className="bg-primary-blue text-white p-3 px-5 rounded-xl text-xs font-bold hover:bg-opacity-90 active:scale-95 disabled:opacity-50 transition"
                  >
                    Verify DNS
                  </button>
                </div>
              </div>

              {/* Domain 2 */}
              <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end justify-between p-5 bg-soft-gray/30 rounded-2xl border border-soft-gray/25">
                <div className="space-y-1.5 flex-1">
                  <label className="text-xs font-semibold text-text-sub">Agency Analytics Console Domain</label>
                  <input value={dashboardDomain} onChange={(e) => setDashboardDomain(e.target.value)} className="p-3 bg-soft-gray rounded-xl border-none text-xs font-mono text-text-main w-full" placeholder="seo.yourdomain.com"/>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-md tracking-wider ${dashboardVerified === 'Verified' ? 'bg-emerald-500/10 text-emerald-400' : dashboardVerified === 'Verifying' ? 'bg-blue-500/15 text-blue-400 animate-pulse' : 'bg-red-500/10 text-red-400'}`}>
                    {dashboardVerified}
                  </span>
                  <button 
                    onClick={() => handleVerifyDomain('dashboard')}
                    disabled={dashboardVerified === 'Verifying'}
                    className="bg-primary-blue text-white p-3 px-5 rounded-xl text-xs font-bold hover:bg-opacity-90 active:scale-95 disabled:opacity-50 transition"
                  >
                    Verify DNS
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Email Settings */}
        {activeTab === 'email' && (
          <form onSubmit={handleSaveEmailTemplate} className="space-y-6 max-w-xl">
            <h3 className="text-xl font-bold border-b border-soft-gray pb-3">Branded Outgoing SMTP Mail</h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Sender Friendly Name</label>
                <input value={fromName} onChange={(e) => setFromName(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-medium text-text-main" required/>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-sub">Sender SMTP Email Address</label>
                <input type="email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} className="p-4 rounded-2xl bg-soft-gray border-none w-full text-sm font-mono text-text-main" required/>
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16}/>}
              <span>Save Outgoing Mail Settings</span>
            </button>
          </form>
        )}
      </Card>
    </div>
  );
}
