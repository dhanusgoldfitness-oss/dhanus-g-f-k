import React, { useState, useEffect } from 'react';
import { 
  Globe, Plus, Trash2, Calendar, Link2, SearchCheck, 
  RefreshCw, CheckCircle2, AlertTriangle, ShieldCheck, 
  ArrowRight, ExternalLink, Activity 
} from 'lucide-react';
import { websiteAuditService, WebsiteProject } from '../services/websiteAuditService';

export default function ProjectRegistry() {
  const [projects, setProjects] = useState<WebsiteProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await websiteAuditService.getProjects();
      if (!error && data) {
        setProjects(data);
      }
    } catch (err) {
      console.error("Error loading registered projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const validateUrl = (testUrl: string) => {
    try {
      new URL(testUrl);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleRegisterProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const trimmedName = name.trim();
    let formattedUrl = url.trim();

    if (!trimmedName) {
      setFormError("Please enter a valid project name.");
      return;
    }

    if (!formattedUrl) {
      setFormError("Please enter a website URL.");
      return;
    }

    // Prepend protocol if missing
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }

    if (!validateUrl(formattedUrl)) {
      setFormError("Please enter a fully-qualified website URL (e.g. https://www.example.com).");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await websiteAuditService.createProject(trimmedName, formattedUrl);
      if (error) {
        setFormError(error);
      } else if (data) {
        setSuccessMessage(`Website project "${data.name}" has been registered successfully with appropriate RLS permissions!`);
        setName('');
        setUrl('');
        await fetchProjects();
      }
    } catch (err: any) {
      setFormError(err.message || "An error occurred while registering the website project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProject = async (projectId: string, projectName: string) => {
    if (confirm(`Are you sure you want to delete "${projectName}"? This action cannot be undone.`)) {
      setLoading(true);
      try {
        const { success, error } = await websiteAuditService.deleteProject(projectId);
        if (success) {
          setSuccessMessage(`Project "${projectName}" was deleted.`);
          await fetchProjects();
        } else {
          alert(error || "Failed to delete project.");
        }
      } catch (err) {
        console.error("Error deleting project:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="space-y-10 font-sans" id="project-registry-container">
      {/* 1. Header Block with Generous Negative Space */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-950/20 to-transparent p-6 rounded-3xl border border-soft-gray dark:border-neutral-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <ShieldCheck size={18} />
            </span>
            <span className="text-[10px] uppercase font-black tracking-widest text-emerald-400 font-mono">Secured RLS Console</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-text-main dark:text-white tracking-tight">
            Project Registration Hub
          </h1>
          <p className="text-sm text-text-sub max-w-2xl leading-relaxed">
            Configure real-time web crawlers and SEO diagnostic properties. Registered domains are protected by client-level Row Level Security rules.
          </p>
        </div>
        <div className="bg-card dark:bg-neutral-900 border border-soft-gray dark:border-neutral-800 px-5 py-3 rounded-2xl flex items-center gap-3">
          <Activity size={18} className="text-emerald-500 animate-pulse" />
          <div className="text-xs">
            <span className="text-text-sub block uppercase font-bold tracking-wider">REGISTRY SIZE</span>
            <span className="font-mono text-sm font-black text-text-main dark:text-white">
              {projects.length} Active {projects.length === 1 ? 'Site' : 'Sites'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 2. Registration Form Panel */}
        <div className="lg:col-span-5 bg-card dark:bg-[#121212] rounded-3xl p-6 md:p-8 border border-soft-gray dark:border-neutral-800 shadow-xl space-y-6" id="registration-form-panel">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-text-main dark:text-white">Register Website Property</h3>
            <p className="text-xs text-text-sub">Add a project to initiate automated audits and page-speed monitoring.</p>
          </div>

          <form onSubmit={handleRegisterProject} className="space-y-4">
            {formError && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-2xl flex gap-2 items-start" id="form-error-banner">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <p className="leading-normal">{formError}</p>
              </div>
            )}

            {successMessage && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs rounded-2xl flex gap-2 items-start" id="form-success-banner">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                <p className="leading-normal">{successMessage}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="project-name-input" className="text-[10px] uppercase font-black text-text-sub tracking-wider">
                Project Name
              </label>
              <input
                id="project-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dhanus Gold Fitness"
                className="w-full bg-soft-gray/50 dark:bg-neutral-900 border border-soft-gray dark:border-neutral-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none rounded-xl px-4 py-3.5 text-xs text-text-main dark:text-white placeholder:text-text-sub/50"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="project-url-input" className="text-[10px] uppercase font-black text-text-sub tracking-wider">
                Website URL
              </label>
              <div className="relative">
                <input
                  id="project-url-input"
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="e.g. https://www.dhanusgoldfitness.com"
                  className="w-full bg-soft-gray/50 dark:bg-neutral-900 border border-soft-gray dark:border-neutral-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none rounded-xl px-4 py-3.5 pl-10 text-xs text-text-main dark:text-white placeholder:text-text-sub/50"
                />
                <Link2 size={14} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-text-sub" />
              </div>
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-800 text-black disabled:text-neutral-500 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="animate-spin" size={14} /> Saving Project...
                </>
              ) : (
                <>
                  <Plus size={14} /> Register & Launch Project
                </>
              )}
            </button>
          </form>
        </div>

        {/* 3. Current Registered Websites Grid */}
        <div className="lg:col-span-7 space-y-4" id="registered-websites-panel">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-text-main dark:text-white flex items-center gap-2">
              <Globe size={18} className="text-emerald-500" /> Active Registry
            </h3>
            <button 
              id="refresh-registry-btn"
              onClick={fetchProjects}
              className="p-2 hover:bg-soft-gray dark:hover:bg-neutral-800 rounded-xl border border-soft-gray dark:border-neutral-800 text-text-sub hover:text-text-main transition cursor-pointer"
              title="Refresh Registry"
            >
              <RefreshCw size={14} className={loading ? "animate-spin text-emerald-500" : ""} />
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-text-sub bg-card dark:bg-[#121212] rounded-3xl border border-soft-gray dark:border-neutral-800 space-y-3 shadow">
              <RefreshCw className="animate-spin text-emerald-500" size={24} />
              <p className="text-xs">Fetching active database registries...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center bg-card dark:bg-[#121212] rounded-3xl border border-soft-gray dark:border-neutral-800 p-8 space-y-4 shadow">
              <div className="w-12 h-12 rounded-full bg-soft-gray dark:bg-neutral-900 border border-soft-gray dark:border-neutral-800 flex items-center justify-center text-text-sub">
                <Globe size={20} />
              </div>
              <div className="space-y-1 max-w-sm">
                <h4 className="font-semibold text-text-main dark:text-white text-sm">No Registered Websites</h4>
                <p className="text-xs text-text-sub leading-relaxed">
                  You haven't registered any website projects yet. Add your first domain using the secured registration console on the left.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4" id="project-cards-grid">
              {projects.map((p) => (
                <div 
                  key={p.id} 
                  id={`project-card-${p.id}`}
                  className="bg-card dark:bg-[#121212] p-5 rounded-2xl border border-soft-gray dark:border-neutral-800 shadow-sm hover:shadow-md hover:border-emerald-500/30 dark:hover:border-emerald-500/20 transition-all group flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 max-w-md">
                    <div>
                      <h4 className="font-bold text-text-main dark:text-white text-base tracking-tight">{p.name}</h4>
                      <div className="flex items-center gap-1.5 mt-1 text-xs text-text-sub">
                        <Link2 size={12} className="shrink-0" />
                        <a 
                          href={p.website_url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="font-mono text-[11px] truncate hover:text-emerald-500 hover:underline flex items-center gap-1 shrink-1"
                        >
                          {p.website_url} <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 text-[10px] font-mono text-text-sub">
                      <span className="flex items-center gap-1 bg-soft-gray/50 dark:bg-neutral-900 px-2 py-0.5 rounded border border-soft-gray/20 dark:border-neutral-850">
                        <Calendar size={10} /> {new Date(p.created_at).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-400">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Active Audit Target
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <a
                      id={`project-audit-btn-${p.id}`}
                      href="/website-optimizer"
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-soft-gray/50 hover:bg-soft-gray dark:bg-neutral-900 dark:hover:bg-neutral-800 text-text-main dark:text-white border border-soft-gray dark:border-neutral-850 rounded-xl text-xs font-semibold transition"
                    >
                      <SearchCheck size={14} className="text-emerald-500" /> Run Diagnostics <ArrowRight size={12} />
                    </a>
                    <button
                      id={`project-delete-btn-${p.id}`}
                      onClick={() => handleDeleteProject(p.id, p.name)}
                      className="p-2.5 bg-red-500/5 hover:bg-red-500/10 text-red-500/80 hover:text-red-500 rounded-xl border border-red-500/10 hover:border-red-500/20 transition cursor-pointer"
                      title="Remove Property"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
