import { useState, useEffect } from 'react';
import { LayoutDashboard, Target, FileSearch, Search, BarChart3, FileText, Users, Sparkles, Settings, Bell, Shield, ShieldCheck, Palette, Zap, Megaphone, Building2, SearchCheck, Sun, Moon, X, FolderKanban } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ModuleType } from '../../types';
import { supabase } from '../../lib/supabaseClient';
import { useToast } from '../../context/ToastContext';
import Dashboard from '../Dashboard';
import AIContentStudio from '../AIContentStudio';
import Audit from '../Audit';
import Optimization from '../Optimization';
import CompetitorAnalysis from '../CompetitorAnalysis';
import AIAssistant from '../AIAssistant';
import KeywordResearch from '../KeywordResearch';
import Reports from '../Reports';
import ClientCRM from '../ClientCRM';
import Billing from '../Billing';
import TeamManagement from '../TeamManagement';
import SuperAdminDashboard from '../SuperAdminDashboard';
import WhiteLabel from '../WhiteLabel';
import SEOAutomation from '../SEOAutomation';
import SaaSLaunch from '../SaaSLaunch';
import Enterprise from '../Enterprise';
import WebsiteOptimizer from '../WebsiteOptimizer';
import ProjectRegistry from '../ProjectRegistry';
import ComingSoon from '../ComingSoon';
import SettingsPage from '../Settings';
import BottomNav from './BottomNav';

const modules = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
  { id: 'project-registry', name: 'Project Registry', icon: FolderKanban },
  { id: 'audit', name: 'Website Audit', icon: FileSearch },
  { id: 'optimization', name: 'One Click Optimize', icon: Target },
  { id: 'aiAssistant', name: 'AI SEO Assistant', icon: Sparkles },
  { id: 'keywords', name: 'Keyword Research', icon: Search },
  { id: 'competitor', name: 'Competitor Analysis', icon: BarChart3 },
  { id: 'reports', name: 'Reports', icon: FileText },
  { id: 'client', name: 'Clients', icon: Users },
  { id: 'automation', name: 'SEO Automation', icon: Zap },
  { id: 'team', name: 'Team Management', icon: Shield },
  { id: 'superAdmin', name: 'Super Admin', icon: ShieldCheck },
  { id: 'whiteLabel', name: 'White Label', icon: Palette },
  { id: 'saasLaunch', name: 'SaaS Launch', icon: Megaphone },
  { id: 'enterprise', name: 'Enterprise', icon: Building2 },
  { id: 'website-optimizer', name: 'AI Website Optimizer', icon: SearchCheck },
  { id: 'settings', name: 'Settings', icon: Settings },
];

export default function MainLayout({ role, defaultModule }: { role: string | null; defaultModule?: ModuleType }) {
  const [activeModule, setActiveModule] = useState<ModuleType>(defaultModule || 'dashboard');
  const [isOwnerAdmin, setIsOwnerAdmin] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });
  const [welcomeToast, setWelcomeToast] = useState<{ show: boolean; user: string } | null>(null);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const checkUserAccess = async () => {
      try {
        if (!supabase) return;
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        // Try checking profiles first
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();

        const activeRole = profile?.role || user.user_metadata?.role || role;

        if (activeRole === 'owner' || activeRole === 'admin') {
          setIsOwnerAdmin(true);
        } else {
          // Check website_optimizer_access
          const { data } = await supabase
            .from('website_optimizer_access')
            .select('role')
            .eq('user_id', user.id)
            .maybeSingle();
            
          if (data && (data.role === 'owner' || data.role === 'admin')) {
            setIsOwnerAdmin(true);
          } else {
            setIsOwnerAdmin(false);
          }
        }
      } catch (err) {
        console.error('Error checking user access in layout:', err);
        setIsOwnerAdmin(false);
      }
    };
    checkUserAccess();
  }, [role]);

  useEffect(() => {
    const showToast = localStorage.getItem('dgf_show_welcome_toast');
    if (showToast === 'true') {
      const loggedUser = localStorage.getItem('dgf_logged_in_user') || 'User';
      setWelcomeToast({ show: true, user: loggedUser });
      localStorage.removeItem('dgf_show_welcome_toast');
      const timer = setTimeout(() => {
        setWelcomeToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Sync state if pathname/defaultModule changes
  useEffect(() => {
    if (location.pathname === '/website-optimizer') {
      setActiveModule('website-optimizer');
    } else if (defaultModule) {
      setActiveModule(defaultModule);
    }
  }, [location.pathname, defaultModule]);

  const handleModuleClick = (moduleId: ModuleType) => {
    setActiveModule(moduleId);
    if (moduleId === 'website-optimizer') {
      navigate('/website-optimizer');
    } else {
      navigate('/dashboard');
    }
  };

  const displayedModules = modules.filter(m => {
    if (m.id === 'website-optimizer') {
      return isOwnerAdmin;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-text-main flex font-sans pb-20 md:pb-0">
      <aside className="w-72 bg-card p-6 hidden md:flex flex-col border-r border-soft-gray rounded-r-3xl">
        <h1 className="text-xl font-bold text-primary-blue mb-10 px-2">DGF AI SEO</h1>
        <nav className="space-y-2 flex-1 overflow-y-auto">
          {displayedModules.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => handleModuleClick(m.id as ModuleType)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl text-sm font-medium transition-all ${
                  activeModule === m.id ? 'bg-primary-blue text-white shadow-lg' : 'text-text-sub hover:bg-soft-gray hover:text-text-main'
                }`}
              >
                <Icon size={20} />
                {m.name}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="h-20 bg-background flex items-center justify-between px-6 md:px-10">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-sub" size={20} />
            <input type="text" placeholder="Search..." className="w-full bg-card p-4 pl-12 rounded-2xl border-none shadow-sm text-sm" />
          </div>
          <div className="flex items-center gap-3 md:gap-6">
            <button 
              id="theme-toggle-btn"
              onClick={toggleDarkMode} 
              className="text-text-sub hover:text-primary-blue p-2.5 rounded-2xl bg-card hover:bg-soft-gray border border-transparent dark:border-soft-gray transition shadow-sm flex items-center justify-center"
              aria-label="Toggle dark mode"
              title="Toggle theme"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="text-text-sub hover:text-primary-blue hidden md:block"><Bell size={24} /></button>
            <div className="hidden md:flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-soft-gray flex items-center justify-center font-bold text-primary-blue">
                {role ? role[0].toUpperCase() : 'O'}
              </div>
            </div>
          </div>
        </header>
        
        <div className="p-6 md:p-10 flex-1 overflow-auto">
          <h2 className="text-2xl md:text-3xl font-bold mb-8">{modules.find(m => m.id === activeModule)?.name}</h2>
            {activeModule === 'dashboard' ? <Dashboard /> : activeModule === 'project-registry' ? <ProjectRegistry /> : activeModule === 'aiStudio' ? <AIContentStudio /> : activeModule === 'audit' ? <Audit /> : activeModule === 'optimization' ? <Optimization /> : activeModule === 'aiAssistant' ? <AIAssistant /> : activeModule === 'keywords' ? <KeywordResearch /> : activeModule === 'competitor' ? <CompetitorAnalysis /> : activeModule === 'reports' ? <Reports /> : activeModule === 'client' ? <ClientCRM /> : activeModule === 'billing' ? <Billing /> : activeModule === 'team' ? <TeamManagement /> : activeModule === 'superAdmin' ? <SuperAdminDashboard /> : activeModule === 'whiteLabel' ? <WhiteLabel /> : activeModule === 'automation' ? <SEOAutomation /> : activeModule === 'saasLaunch' ? <SaaSLaunch /> : activeModule === 'enterprise' ? <Enterprise /> : activeModule === 'website-optimizer' ? <WebsiteOptimizer /> : activeModule === 'settings' ? <SettingsPage /> : <ComingSoon moduleName={modules.find(m => m.id === activeModule)?.name || "Module"} />}
        </div>
      </main>
      <BottomNav activeModule={activeModule} setActiveModule={handleModuleClick} />

      <AnimatePresence>
        {welcomeToast && welcomeToast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-card dark:bg-[#181816] text-text-main border border-soft-gray dark:border-[#2A2A27] rounded-2xl shadow-2xl p-4 flex gap-4 items-start select-none"
          >
            <div className="p-2.5 bg-emerald-500/10 text-[#4CD964] rounded-xl flex items-center justify-center shrink-0">
              <Sparkles size={20} className="animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <h4 className="font-bold text-sm tracking-tight text-text-main">Welcome Back</h4>
              <p className="text-xs text-text-sub leading-relaxed">
                Successfully logged in as <span className="text-[#3FA0FF] font-semibold">{welcomeToast.user}</span>. Welcome to your SEO Command Center!
              </p>
            </div>
            <button 
              onClick={() => setWelcomeToast(null)}
              className="text-text-sub hover:text-text-main p-1 hover:bg-soft-gray rounded-lg transition"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
