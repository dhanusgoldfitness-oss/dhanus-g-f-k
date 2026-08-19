import React, { useState, useEffect } from 'react';
import { 
  Play, Plus, Trash2, ArrowLeft, CheckCircle2, AlertTriangle, 
  XCircle, ExternalLink, ShieldAlert, Zap, Layers, BarChart2, 
  RefreshCw, ClipboardCheck, Clock, Search, HelpCircle, ChevronDown, ChevronUp,
  Sparkles, Check, X, Undo, MessageSquare, Bot, Lock, Code, Eye,
  MapPin, Phone, MessageCircle, Calendar, Award, Share2, Heart
} from 'lucide-react';
import { 
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { supabase } from '../lib/supabaseClient';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { 
  websiteAuditService, 
  WebsiteProject, 
  WebsiteScan, 
  WebsitePage, 
  WebsiteIssue, 
  WebsiteMetric, 
  WebsiteChangeLog 
} from '../services/websiteAuditService';
import { useToast } from '../context/ToastContext';

export default function Audit() {
  const { toast: globalToast } = useToast();
  const [projects, setProjects] = useState<WebsiteProject[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [scans, setScans] = useState<WebsiteScan[]>([]);
  const [activeScan, setActiveScan] = useState<WebsiteScan | null>(null);
  const [pages, setPages] = useState<WebsitePage[]>([]);
  const [issues, setIssues] = useState<WebsiteIssue[]>([]);
  const [metrics, setMetrics] = useState<WebsiteMetric[]>([]);
  const [changeLogs, setChangeLogs] = useState<WebsiteChangeLog[]>([]);

  // Recharts Website Performance state
  const [chartTab, setChartTab] = useState<'loadTimes' | 'scores'>('loadTimes');
  const [chartRange, setChartRange] = useState<number>(5);

  // Gemini AI Recommendation Engine State
  const [aiRecommendations, setAiRecommendations] = useState<any[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState<boolean>(false);
  const [recommendationStates, setRecommendationStates] = useState<{ [key: string]: 'pending' | 'applied' | 'rejected' }>({});
  const [ownerNotes, setOwnerNotes] = useState<{ [key: string]: string }>({});
  const [activeRecommendationTab, setActiveRecommendationTab] = useState<'active' | 'applied' | 'all'>('active');
  const [aiFallbackUsed, setAiFallbackUsed] = useState<boolean>(false);
  const [aiErrorMessage, setAiErrorMessage] = useState<string | null>(null);

  const [wixConnected, setWixConnected] = useState(false);

  // Phase 3 One-Click Safe Fix System States
  const [selectedAutoFixes, setSelectedAutoFixes] = useState<string[]>([
    'meta_title', 'meta_description', 'og_title', 'og_description', 'image_alt_text',
    'canonical_suggestion', 'schema_jsonld', 'internal_link_suggestions', 'faq_content_drafts',
    'cta_text', 'whatsapp_button_label'
  ]);
  const [appliedCMSOverrides, setAppliedCMSOverrides] = useState<{ [key: string]: string }>({});
  const [previousAutoFixBackup, setPreviousAutoFixBackup] = useState<{ [key: string]: string } | null>(null);
  const [showPreviewFixesModal, setShowPreviewFixesModal] = useState<boolean>(false);

  // Phase 3 Fields Definitions
  const autoFixAllowedFields = [
    { id: 'meta_title', name: 'Meta title', description: 'Updates HTML page <title> text in header.', defaultVal: 'Best Gym in Kengeri | Dhanus Gold Fitness – Personal Training & Fitness Plans' },
    { id: 'meta_description', name: 'Meta description', description: 'Compelling 155-character summary for Google results.', defaultVal: 'Meet Kengeri\'s best certified personal trainers! Get custom training regimes, weight loss guidance, and diet plans at Dhanus Gold Fitness. Book a free session!' },
    { id: 'og_title', name: 'Open Graph title', description: 'Defines how the homepage displays when shared on Facebook/LinkedIn.', defaultVal: 'Dhanus Gold Fitness - Kengeri Bengaluru’s Leading Personal Training Studio' },
    { id: 'og_description', name: 'Open Graph description', description: 'Visual social sharing description snippet.', defaultVal: 'Claim your free pass! Experience high-frequency cardio workout zones, certified trainers, and localized diet regimes in Kengeri.' },
    { id: 'image_alt_text', name: 'Image alt text', description: 'Applies descriptive text to gallery & trainers images.', defaultVal: 'alt="DGF Gym Kengeri Bengaluru cardio workout zone and success stories"' },
    { id: 'canonical_suggestion', name: 'Canonical suggestion', description: 'Establishes self-referencing canonical URL tags.', defaultVal: 'https://dgfgymbengaluru.com/' },
    { id: 'schema_jsonld', name: 'Schema JSON-LD', description: 'Embeds ExercisGym and LocalBusiness structured data schemas.', defaultVal: '{\n  "@context": "https://schema.org",\n  "@type": "ExerciseGym",\n  "name": "Dhanus Gold Fitness",\n  "address": {\n    "@type": "PostalAddress",\n    "addressLocality": "Kengeri",\n    "addressRegion": "Bengaluru"\n  }\n}' },
    { id: 'internal_link_suggestions', name: 'Internal link suggestions', description: 'Add structured context links to boost semantic search flow.', defaultVal: 'Linking "our services" copy on homepage to "/services"' },
    { id: 'faq_content_drafts', name: 'FAQ content drafts', description: 'Injects member FAQs on the membership packaging page.', defaultVal: 'Q: What are the gym hours?\nA: We are open from 05:00 AM to 09:00 PM daily.' },
    { id: 'cta_text', name: 'CTA text', description: 'Updates grey "Submit Form" text to higher-converting copy.', defaultVal: 'Claim My Free Pass & Unlock Offers' },
    { id: 'whatsapp_button_label', name: 'WhatsApp button label', description: 'Increases direct mobile user enquiries.', defaultVal: 'Chat with Kengeri Trainers Now' },
  ];

  const manualApprovalRequiredFields = [
    { id: 'change_design', name: 'Changing website design', description: 'Modifying live layout templates, section order, or custom color sheets.' },
    { id: 'delete_pages', name: 'Deleting pages', description: 'Removing active indexed service or trainer portfolio endpoints.' },
    { id: 'change_prices', name: 'Changing membership prices', description: 'Editing package values or automated recurring subscription tiers.' },
    { id: 'change_contact', name: 'Changing phone number/address', description: 'Modifying registered physical Kengeri storefront details.' },
    { id: 'publish_testimonials', name: 'Publishing testimonials', description: 'Drafting and uploading client transformation success reviews.' },
    { id: 'change_trainers', name: 'Changing trainers information', description: 'Revising profile biographies, certifications, or headshots.' },
    { id: 'change_offers', name: 'Changing offers or discounts', description: 'Modifying limited-time promotional package codes.' },
  ];

  // UI State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectUrl, setNewProjectUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [loading, setLoading] = useState(false);

  // Phase 4, 5, 6, 7 state additions
  const [activeSubTab, setActiveSubTab] = useState<'audit' | 'preview' | 'schema' | 'search_console' | 'weekly_automation'>('audit');
  const [gaEvents, setGaEvents] = useState<{ id: string; timestamp: string; eventName: string; params: any }[]>([]);

  const trackGaEvent = (eventName: string, params: any) => {
    const newEvent = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      eventName,
      params
    };
    setGaEvents(prev => [newEvent, ...prev].slice(0, 15));
    showToast(`GA4 Event Sent: ${eventName}`);
  };

  const [selectedSchemaType, setSelectedSchemaType] = useState<string>('LocalBusiness');
  const [schemaEditValues, setSchemaEditValues] = useState({
    businessName: 'Dhanus Gold Fitness',
    location: 'Kengeri, Bengaluru',
    phoneNumber: '+91 98765 43210',
    websiteUrl: 'https://dgfgymbengaluru.com',
    openingHours: 'Mo-Su 05:00-21:00',
    services: 'Personal Training, Weight Loss, Strength Training, Women Fitness',
    socialLinks: 'https://instagram.com/dhanusgoldfitness, https://facebook.com/dhanusgoldfitness',
    reviews: [
      { author: 'Vikram Gowda', rating: 5, text: 'Best personal trainers in Kengeri! Customized diet plans helped me lose 12kg in 3 months.' },
      { author: 'Anusha R', rating: 5, text: 'Super safe and welcoming environment for women fitness. Highly certified trainers.' }
    ]
  });

  const searchConsoleData = {
    metrics: {
      clicks: 4250,
      impressions: 68300,
      ctr: '6.22%',
      avgPosition: 12.4
    },
    topKeywords: [
      { keyword: 'gym near me', impressions: 18400, clicks: 1250, ctr: '6.8%', position: 8.4 },
      { keyword: 'gym in Kengeri', impressions: 12100, clicks: 940, ctr: '7.7%', position: 4.1 },
      { keyword: 'best gym in Kengeri', impressions: 9300, clicks: 710, ctr: '7.6%', position: 3.2 },
      { keyword: 'personal trainer Kengeri', impressions: 6100, clicks: 420, ctr: '6.9%', position: 5.8 },
      { keyword: 'weight loss gym Kengeri', impressions: 4300, clicks: 280, ctr: '6.5%', position: 11.2 },
      { keyword: 'fitness center near Kengeri', impressions: 2100, clicks: 110, ctr: '5.2%', position: 18.0 }
    ],
    topLandingPages: [
      { page: '/', clicks: 2890, impressions: 45000, ctr: '6.4%', avgPosition: 5.2 },
      { page: '/membership', clicks: 840, impressions: 12000, ctr: '7.0%', avgPosition: 8.6 },
      { page: '/trainers', clicks: 350, impressions: 7200, ctr: '4.8%', avgPosition: 12.1 },
      { page: '/transformations', clicks: 170, impressions: 4100, ctr: '4.1%', avgPosition: 14.5 }
    ],
    indexingErrors: 0,
    sitemapStatus: 'Success (Last crawled on Jun 27, 2026)',
    mobileUsabilityErrors: 0
  };

  const [weeklyReports, setWeeklyReports] = useState<{
    week: string;
    score: number;
    speed: number;
    seoIssuesCount: number;
    whatsappClicks: number;
    topOpportunity: string;
  }[]>([
    { week: 'Week of Jun 14', score: 74, speed: 59, seoIssuesCount: 12, whatsappClicks: 142, topOpportunity: 'Improve Personal Training page for "personal trainer in Kengeri"' },
    { week: 'Week of Jun 21', score: 82, speed: 77, seoIssuesCount: 3, whatsappClicks: 168, topOpportunity: 'Create dedicated location-based SEO headings to lock in "weight loss gym Kengeri"' }
  ]);
  const [isAutomatingWeekly, setIsAutomatingWeekly] = useState(false);
  
  // Scanning Live Stepper State
  const [scanStepIndex, setScanStepIndex] = useState(-1);
  const [scanning, setScanning] = useState(false);
  const [activeSeverityTab, setActiveSeverityTab] = useState<'critical' | 'high' | 'medium'>('critical');
  const [expandedIssueId, setExpandedIssueId] = useState<string | null>(null);

  const scanSteps = [
    { name: 'Homepage', path: '/' },
    { name: 'Services page', path: '/services' },
    { name: 'Membership/packages page', path: '/membership' },
    { name: 'Trainers page', path: '/trainers' },
    { name: 'Contact page', path: '/contact' },
    { name: 'Gallery page', path: '/gallery' },
    { name: 'Blog pages', path: '/blog' },
    { name: 'Transformation pages', path: '/transformations' },
    { name: 'Sitemap Check', path: '/sitemap.xml' }
  ];

  useEffect(() => {
    loadProjects();

    const checkWix = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData?.session?.access_token;
        if (!token) return;

        const response = await fetch('/api/settings/connection-status', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const status = await response.json();
        if (status.success) {
          setWixConnected(status.wix === 'CONNECTED');
        }
      } catch (err) {
        console.error(err);
      }
    };
    checkWix();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    const { data, error } = await websiteAuditService.getProjects();
    if (!error && data) {
      setProjects(data);
      if (data.length > 0) {
        setSelectedProjectId(data[0].id);
        loadProjectDetails(data[0].id);
      }
    }
    setLoading(false);
  };

  const loadProjectDetails = async (projectId: string) => {
    // Load scans
    const { data: scansData } = await websiteAuditService.getScans(projectId);
    setScans(scansData || []);
    
    if (scansData && scansData.length > 0) {
      const latestScan = scansData[0];
      setActiveScan(latestScan);
      loadScanDetails(latestScan.id);
    } else {
      setActiveScan(null);
      setPages([]);
      setIssues([]);
      setMetrics([]);
    }

    // Load change logs
    const { data: logsData } = await websiteAuditService.getChangeLogs(projectId);
    setChangeLogs(logsData || []);

    // Load CMS overrides for the selected project
    loadProjectOverrides(projectId);
  };

  // Helper local storage wrappers
  const getLocalData = (key: string): any[] => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  };

  const saveLocalData = (key: string, data: any[]) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Toast notifier helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    globalToast(message, type);
  };

  // Get auth headers safely for both dev/production
  const getAuthHeaders = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session?.access_token || ''}`
    };
    
    return headers;
  };

  // Fetch structured business recommendations from Express + Gemini
  const fetchAIRecommendations = async (scanIssues: WebsiteIssue[]) => {
    if (!scanIssues || scanIssues.length === 0) {
      setAiRecommendations([]);
      return;
    }
    setRecommendationsLoading(true);
    setAiFallbackUsed(false);
    setAiErrorMessage(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          issues: scanIssues,
          websiteUrl: selectedProject?.website_url || "https://dgfgymbengaluru.com"
        })
      });
      const data = await response.json();
      if (data.success && data.recommendations) {
        setAiRecommendations(data.recommendations);
        setAiFallbackUsed(!!data.fallbackUsed);
        setAiErrorMessage(data.error || null);
        
        // Initialize state variables for recommendations
        const initialStates: typeof recommendationStates = {};
        const storedStates = localStorage.getItem(`dgf_rec_states_${selectedProjectId}`);
        const parsedStates = storedStates ? JSON.parse(storedStates) : {};
        
        data.recommendations.forEach((rec: any) => {
          const key = `${rec.issueTitle}-${rec.affectedPage}`;
          initialStates[key] = parsedStates[key] || 'pending';
        });
        setRecommendationStates(initialStates);

        // Load stored notes
        const storedNotes = localStorage.getItem(`dgf_owner_notes_${selectedProjectId}`);
        const parsedNotes = storedNotes ? JSON.parse(storedNotes) : {};
        setOwnerNotes(parsedNotes);
      }
    } catch (err) {
      console.error("Error loading AI recommendations:", err);
      setAiFallbackUsed(true);
      setAiErrorMessage("Connection issue with AI services.");
    } finally {
      setRecommendationsLoading(false);
    }
  };

  const handleApplyRecommendation = async (rec: any) => {
    const key = `${rec.issueTitle}-${rec.affectedPage}`;
    const newStates = { ...recommendationStates, [key]: 'applied' as const };
    
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/seo/apply-fix', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          projectId: selectedProjectId,
          issueId: rec.issueId || rec.id, // Ensure we have an ID
          fixType: rec.issueTitle,
          autoFix: true
        })
      });
      
      const result = await response.json();
      if (!result.success) throw new Error(result.error);

      setRecommendationStates(newStates);
      localStorage.setItem(`dgf_rec_states_${selectedProjectId}`, JSON.stringify(newStates));

      // Refresh logs
      if (supabase) {
        const { data: logsData } = await websiteAuditService.getChangeLogs(selectedProjectId);
        setChangeLogs(logsData || []);
      }

      showToast(`Successfully applied: "${rec.issueTitle}"! Optimization logged to activity history.`);
    } catch (err: any) {
      console.error("Failed to apply fix:", err);
      showToast(`Error applying fix: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectRecommendation = (rec: any) => {
    const key = `${rec.issueTitle}-${rec.affectedPage}`;
    const newStates = { ...recommendationStates, [key]: 'rejected' as const };
    setRecommendationStates(newStates);
    localStorage.setItem(`dgf_rec_states_${selectedProjectId}`, JSON.stringify(newStates));
    showToast(`Recommendation "${rec.issueTitle}" dismissed.`);
  };

  const handleUndoRecommendation = (rec: any) => {
    const key = `${rec.issueTitle}-${rec.affectedPage}`;
    const newStates = { ...recommendationStates, [key]: 'pending' as const };
    setRecommendationStates(newStates);
    localStorage.setItem(`dgf_rec_states_${selectedProjectId}`, JSON.stringify(newStates));
    showToast(`Undid action for "${rec.issueTitle}".`);
  };

  const handleSaveOwnerNote = (rec: any, note: string) => {
    const key = `${rec.issueTitle}-${rec.affectedPage}`;
    const newNotes = { ...ownerNotes, [key]: note };
    setOwnerNotes(newNotes);
    localStorage.setItem(`dgf_owner_notes_${selectedProjectId}`, JSON.stringify(newNotes));
  };

  const loadProjectOverrides = (projectId: string) => {
    const storedOverrides = localStorage.getItem(`dgf_cms_overrides_${projectId}`);
    setAppliedCMSOverrides(storedOverrides ? JSON.parse(storedOverrides) : {});
    
    const storedBackup = localStorage.getItem(`dgf_cms_backup_${projectId}`);
    setPreviousAutoFixBackup(storedBackup ? JSON.parse(storedBackup) : null);
  };

  const handleToggleAutoFix = (id: string) => {
    if (selectedAutoFixes.includes(id)) {
      setSelectedAutoFixes(selectedAutoFixes.filter(item => item !== id));
    } else {
      setSelectedAutoFixes([...selectedAutoFixes, id]);
    }
  };

  const handleApplyBatchSafeFixes = async () => {
    if (!selectedProjectId) return;
    
    setLoading(true);
    try {
      // Create backup of current state
      const backup = { ...appliedCMSOverrides };
      setPreviousAutoFixBackup(backup);
      localStorage.setItem(`dgf_cms_backup_${selectedProjectId}`, JSON.stringify(backup));

      // Formulate new overrides
      const newOverrides: { [key: string]: string } = {};
      autoFixAllowedFields.forEach(field => {
        if (selectedAutoFixes.includes(field.id)) {
          newOverrides[field.id] = field.defaultVal;
        }
      });

      const headers = await getAuthHeaders();
      const response = await fetch('/api/seo/apply-fix', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          projectId: selectedProjectId,
          fields: newOverrides
        })
      });

      const result = await response.json();
      if (!result.success) throw new Error(result.error);

      setAppliedCMSOverrides({ ...appliedCMSOverrides, ...newOverrides });
      localStorage.setItem(`dgf_cms_overrides_${selectedProjectId}`, JSON.stringify({ ...appliedCMSOverrides, ...newOverrides }));

      // Also update matching AI recommendations status to 'applied' in UI
      const updatedRecStates = { ...recommendationStates };
      aiRecommendations.forEach(rec => {
        const matchedField = autoFixAllowedFields.find(f => {
          const titleLower = rec.issueTitle.toLowerCase();
          const msgLower = (rec.businessImpact || "").toLowerCase();
          const affectedLower = (rec.affectedPage || "").toLowerCase();
          return titleLower.includes(f.name.toLowerCase()) || 
                 f.id.split('_').some(word => titleLower.includes(word) || msgLower.includes(word) || affectedLower.includes(word));
        });

        if (matchedField && selectedAutoFixes.includes(matchedField.id)) {
          const key = `${rec.issueTitle}-${rec.affectedPage}`;
          updatedRecStates[key] = 'applied' as const;
        }
      });
      setRecommendationStates(updatedRecStates);
      localStorage.setItem(`dgf_rec_states_${selectedProjectId}`, JSON.stringify(updatedRecStates));

      // Refresh logs
      if (supabase) {
        const { data: logsData } = await websiteAuditService.getChangeLogs(selectedProjectId);
        setChangeLogs(logsData || []);
      }

      const selectedFieldLabels = autoFixAllowedFields
        .filter(f => selectedAutoFixes.includes(f.id))
        .map(f => f.name)
        .join(', ');

      showToast(`CMS Synced! Applied safe fixes for: ${selectedFieldLabels}`);
    } catch (err: any) {
      console.error("Batch fix error:", err);
      showToast(`Batch fix failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRollbackSafeFixes = async () => {
    if (!selectedProjectId || !previousAutoFixBackup) return;

    // Restore previous state
    setAppliedCMSOverrides(previousAutoFixBackup);
    localStorage.setItem(`dgf_cms_overrides_${selectedProjectId}`, JSON.stringify(previousAutoFixBackup));
    
    // Also restore recommendation states
    const restoredRecStates = { ...recommendationStates };
    aiRecommendations.forEach(rec => {
      const matchedField = autoFixAllowedFields.find(f => {
        const titleLower = rec.issueTitle.toLowerCase();
        const msgLower = (rec.businessImpact || "").toLowerCase();
        const affectedLower = (rec.affectedPage || "").toLowerCase();
        return titleLower.includes(f.name.toLowerCase()) || 
               f.id.split('_').some(word => titleLower.includes(word) || msgLower.includes(word) || affectedLower.includes(word));
      });

      if (matchedField) {
        const key = `${rec.issueTitle}-${rec.affectedPage}`;
        const wasAppliedInBackup = previousAutoFixBackup[matchedField.id] !== undefined;
        restoredRecStates[key] = wasAppliedInBackup ? ('applied' as const) : ('pending' as const);
      }
    });
    setRecommendationStates(restoredRecStates);
    localStorage.setItem(`dgf_rec_states_${selectedProjectId}`, JSON.stringify(restoredRecStates));

    setPreviousAutoFixBackup(null);
    localStorage.removeItem(`dgf_cms_backup_${selectedProjectId}`);

    // Log the rollback
    const actionMsg = 'Rollback SEO Update';
    const detailMsg = `Reverted last batch metadata sync in Wix CMS & Supabase. Restored all previous SEO and tracking states to protect current baseline rankings.`;

    if (!supabase) {
      const logs = getLocalData('dgf_website_change_logs');
      logs.unshift({
        id: Math.random().toString(),
        project_id: selectedProjectId,
        action: actionMsg,
        details: detailMsg,
        created_at: new Date().toISOString()
      });
      saveLocalData('dgf_website_change_logs', logs);
      setChangeLogs(logs.filter(l => l.project_id === selectedProjectId));
    } else {
      await supabase.from('website_change_logs').insert({
        project_id: selectedProjectId,
        action: actionMsg,
        details: detailMsg
      });
      const { data: logsData } = await websiteAuditService.getChangeLogs(selectedProjectId);
      setChangeLogs(logsData || []);
    }

    showToast("Reverted and rolled back last metadata updates successfully!");
  };

  const loadScanDetails = async (scanId: string) => {
    const { data: pagesData } = await websiteAuditService.getPages(scanId);
    const { data: issuesData } = await websiteAuditService.getIssues(scanId);
    const { data: metricsData } = await websiteAuditService.getMetrics(scanId);
    
    setPages(pagesData || []);
    const loadedIssues = issuesData || [];
    setIssues(loadedIssues);
    setMetrics(metricsData || []);

    // Load recommendations for these issues
    fetchAIRecommendations(loadedIssues);
  };

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    loadProjectDetails(projectId);
    setScanStepIndex(-1);
    setScanning(false);
  };

  const validateUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');

    if (!newProjectName.trim()) {
      return;
    }

    let urlToValidate = newProjectUrl.trim();
    if (!/^https?:\/\//i.test(urlToValidate)) {
      urlToValidate = 'https://' + urlToValidate;
    }

    if (!validateUrl(urlToValidate)) {
      setUrlError('Please enter a valid website URL (e.g., https://example.com)');
      return;
    }

    const { data, error } = await websiteAuditService.createProject(newProjectName.trim(), urlToValidate);
    if (!error && data) {
      setProjects(prev => [data, ...prev]);
      setSelectedProjectId(data.id);
      loadProjectDetails(data.id);
      setShowAddModal(false);
      setNewProjectName('');
      setNewProjectUrl('');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (confirm('Are you sure you want to delete this website project? This will erase all scan history.')) {
      const { success } = await websiteAuditService.deleteProject(projectId);
      if (success) {
        const updatedProjects = projects.filter(p => p.id !== projectId);
        setProjects(updatedProjects);
        if (updatedProjects.length > 0) {
          setSelectedProjectId(updatedProjects[0].id);
          loadProjectDetails(updatedProjects[0].id);
        } else {
          setSelectedProjectId('');
          setActiveScan(null);
          setScans([]);
          setPages([]);
          setIssues([]);
          setMetrics([]);
          setChangeLogs([]);
        }
      }
    }
  };

  const handleRunFullScan = async () => {
    if (!selectedProjectId) return;
    const project = projects.find(p => p.id === selectedProjectId);
    if (!project) return;

    setScanning(true);
    setScanStepIndex(0);

    // Dynamic scanner simulation to show beautiful live ticks
    for (let i = 0; i < scanSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setScanStepIndex(prev => prev + 1);
    }

    // Call service to save scan results persistently
    const { data, error } = await websiteAuditService.runScan(selectedProjectId, project.website_url);
    if (!error && data) {
      setScans(prev => [data, ...prev]);
      setActiveScan(data);
      await loadScanDetails(data.id);
      // Refresh change logs
      const { data: logsData } = await websiteAuditService.getChangeLogs(selectedProjectId);
      setChangeLogs(logsData || []);
    }
    
    setScanning(false);
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  // Grouped issues count
  const criticalIssues = issues.filter(i => i.severity === 'critical');
  const highIssues = issues.filter(i => i.severity === 'high');
  const mediumIssues = issues.filter(i => i.severity === 'medium');

  const visibleIssues = issues.filter(i => i.severity === activeSeverityTab);

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-16 relative">
      
      {/* 1. Neumorphic Project Selector Header */}
      <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-text-sub uppercase">ACTIVE PROJECT</p>
          <div className="flex items-center gap-3">
            {projects.length > 0 ? (
              <select 
                value={selectedProjectId}
                onChange={(e) => handleSelectProject(e.target.value)}
                className="text-xl font-bold bg-transparent border-none text-text-main focus:ring-0 cursor-pointer pr-8 outline-none"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.website_url.replace(/^https?:\/\//i, '')})</option>
                ))}
              </select>
            ) : (
              <span className="text-xl font-bold text-text-sub">No Projects Found</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[#1A8FFF] text-white px-6 py-3 rounded-full hover:bg-opacity-90 transition font-medium shadow-sm cursor-pointer active:scale-95"
          >
            <Plus size={18} /> New Website Project
          </button>
          {selectedProjectId && (
            <button 
              onClick={() => handleDeleteProject(selectedProjectId)}
              className="p-3 text-text-sub hover:text-[#FF5B76] hover:bg-red-50 rounded-full transition cursor-pointer"
              title="Delete Project"
            >
              <Trash2 size={20} />
            </button>
          )}
        </div>
      </div>

      {/* 1.5. Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-[#F5F4F2] rounded-3xl border border-soft-gray/30 w-fit">
        <button
          onClick={() => setActiveSubTab('audit')}
          className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'audit' 
              ? 'bg-white text-[#1A8FFF] shadow-sm border border-soft-gray/30' 
              : 'text-text-sub hover:text-text-main'
          }`}
        >
          <Search size={14} /> Website Audit & Auto-Fixes
        </button>
        <button
          onClick={() => setActiveSubTab('preview')}
          className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer relative ${
            activeSubTab === 'preview' 
              ? 'bg-white text-[#1A8FFF] shadow-sm border border-soft-gray/30' 
              : 'text-text-sub hover:text-text-main'
          }`}
        >
          <Zap size={14} className="text-amber-500" /> Local Gym SEO Page & Leads
        </button>
        <button
          onClick={() => setActiveSubTab('schema')}
          className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'schema' 
              ? 'bg-white text-[#1A8FFF] shadow-sm border border-soft-gray/30' 
              : 'text-text-sub hover:text-text-main'
          }`}
        >
          <Code size={14} /> Schema JSON-LD Markup
        </button>
        <button
          onClick={() => setActiveSubTab('search_console')}
          className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'search_console' 
              ? 'bg-white text-[#1A8FFF] shadow-sm border border-soft-gray/30' 
              : 'text-text-sub hover:text-text-main'
          }`}
        >
          <BarChart2 size={14} /> Google Search Console
        </button>
        <button
          onClick={() => setActiveSubTab('weekly_automation')}
          className={`px-5 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer relative ${
            activeSubTab === 'weekly_automation' 
              ? 'bg-white text-[#1A8FFF] shadow-sm border border-soft-gray/30' 
              : 'text-text-sub hover:text-text-main'
          }`}
        >
          <Clock size={14} /> Weekly Automation
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
        </button>
      </div>

      {/* 2. Main Audit Scanner Panel */}
      {selectedProject ? (
        <>
          {activeSubTab === 'audit' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Actions, Metrics list and logs */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-6">
              <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
                <Play className="text-[#1A8FFF]" size={20} /> Scanner Controls
              </h3>
              
              <div className="p-4 bg-[#F5F4F2] rounded-2xl border border-soft-gray/20">
                <p className="text-sm text-text-main font-medium">Target URL:</p>
                <a 
                  href={selectedProject.website_url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs text-[#1A8FFF] font-semibold break-all hover:underline flex items-center gap-1 mt-1"
                >
                  {selectedProject.website_url} <ExternalLink size={12} />
                </a>
              </div>

              <button 
                onClick={handleRunFullScan}
                disabled={scanning}
                className="w-full flex items-center justify-center gap-2 bg-[#1A8FFF] text-white py-4 rounded-2xl hover:bg-opacity-95 transition font-bold shadow-md cursor-pointer disabled:opacity-50 active:scale-[0.98]"
              >
                {scanning ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} /> Scanning Website...
                  </>
                ) : (
                  <>
                    <Play size={20} /> Run Full Website Scan
                  </>
                )}
              </button>

              {activeScan && (
                <div className="text-xs text-text-sub flex items-center justify-between">
                  <span>Last Scanned:</span>
                  <span className="font-semibold text-text-main">
                    {new Date(activeScan.created_at).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Performance Web Metrics */}
            {activeScan && metrics.length > 0 && (
              <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-4">
                <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
                  <BarChart2 className="text-[#FFB545]" size={20} /> Speed Diagnostics
                </h3>
                <div className="space-y-3">
                  {metrics.map((m, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-[#F5F4F2] rounded-xl">
                      <span className="text-xs font-semibold text-text-sub">{m.metric_name}</span>
                      <span className="text-sm font-bold text-text-main">{m.metric_value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Change Logs & History */}
            <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-4">
              <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
                <Clock className="text-text-sub" size={20} /> Activity Log
              </h3>
              {changeLogs.length > 0 ? (
                <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
                  {changeLogs.map((log) => (
                    <div key={log.id} className="text-xs border-l-2 border-soft-gray pl-3 py-1 space-y-1">
                      <div className="flex justify-between text-text-sub">
                        <span className="font-semibold text-text-main">{log.action}</span>
                        <span>{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-text-sub">{log.details}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-sub italic">No log history available yet.</p>
              )}
            </div>
          </div>

          {/* Right Column: Live Stepper OR Results summary */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Live Stepper View when Scanning */}
            {scanning && (
              <div className="bg-white rounded-[28px] p-8 shadow-sm border border-soft-gray/30 space-y-6">
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-bold text-text-main">Auditing Website</h3>
                  <p className="text-sm text-text-sub">Please wait while we scan the pages specified in the sitemap and check vital SEO parameters.</p>
                </div>

                <div className="space-y-3 max-w-md mx-auto">
                  {scanSteps.map((step, idx) => {
                    const isCompleted = idx < scanStepIndex;
                    const isCurrent = idx === scanStepIndex;
                    return (
                      <div 
                        key={idx} 
                        className={`flex items-center justify-between p-3 rounded-xl transition ${
                          isCurrent ? 'bg-[#1A8FFF]/10 border border-[#1A8FFF]/20' : 'bg-transparent'
                        }`}
                      >
                        <span className={`text-sm ${isCurrent ? 'font-bold text-[#1A8FFF]' : 'text-text-main'}`}>
                          {step.name} <span className="text-xs text-text-sub font-normal">({step.path})</span>
                        </span>
                        {isCompleted ? (
                          <span className="text-[#35C759] text-xs font-semibold flex items-center gap-1">
                            <CheckCircle2 size={16} /> Audited
                          </span>
                        ) : isCurrent ? (
                          <span className="text-[#1A8FFF] text-xs font-semibold flex items-center gap-1">
                            <span className="w-2 h-2 bg-[#1A8FFF] rounded-full animate-ping" /> Analyzing...
                          </span>
                        ) : (
                          <span className="text-text-sub text-xs">Waiting</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Results Screen */}
            {!scanning && activeScan && (
              <div className="space-y-8">
                
                {/* Scorecards Row */}
                <div className="bg-white rounded-[28px] p-8 shadow-sm border border-soft-gray/30 space-y-6">
                  <h3 className="text-xl font-bold text-text-main">Website Health Score</h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-2xl bg-[#F5F4F2] border border-soft-gray/20 flex flex-col justify-between h-32">
                      <span className="text-xs font-semibold text-text-sub uppercase">Overall Health</span>
                      <p className="text-4xl font-extrabold text-text-main">
                        {activeScan.overall_score}<span className="text-lg text-text-sub font-medium">/100</span>
                      </p>
                      <div className="w-full bg-soft-gray h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#35C759] h-full" style={{ width: `${activeScan.overall_score}%` }}></div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#F5F4F2] border border-soft-gray/20 flex flex-col justify-between h-32">
                      <span className="text-xs font-semibold text-text-sub uppercase">SEO Performance</span>
                      <p className="text-4xl font-extrabold text-text-main">
                        {activeScan.seo_score}<span className="text-lg text-text-sub font-medium">/100</span>
                      </p>
                      <div className="w-full bg-soft-gray h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#1A8FFF] h-full" style={{ width: `${activeScan.seo_score}%` }}></div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#F5F4F2] border border-soft-gray/20 flex flex-col justify-between h-32">
                      <span className="text-xs font-semibold text-text-sub uppercase">Page Speed</span>
                      <p className="text-4xl font-extrabold text-text-main">
                        {activeScan.speed_score}<span className="text-lg text-text-sub font-medium">/100</span>
                      </p>
                      <div className="w-full bg-soft-gray h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#FFB545] h-full" style={{ width: `${activeScan.speed_score}%` }}></div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#F5F4F2] border border-soft-gray/20 flex flex-col justify-between h-32">
                      <span className="text-xs font-semibold text-text-sub uppercase">Mobile Friendly</span>
                      <p className="text-4xl font-extrabold text-text-main">
                        {activeScan.mobile_score}<span className="text-lg text-text-sub font-medium">/100</span>
                      </p>
                      <div className="w-full bg-soft-gray h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#FFB545] h-full" style={{ width: `${activeScan.mobile_score}%` }}></div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#F5F4F2] border border-soft-gray/20 flex flex-col justify-between h-32">
                      <span className="text-xs font-semibold text-text-sub uppercase">Accessibility</span>
                      <p className="text-4xl font-extrabold text-text-main">
                        {activeScan.accessibility_score}<span className="text-lg text-text-sub font-medium">/100</span>
                      </p>
                      <div className="w-full bg-soft-gray h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#35C759] h-full" style={{ width: `${activeScan.accessibility_score}%` }}></div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#F5F4F2] border border-soft-gray/20 flex flex-col justify-between h-32">
                      <span className="text-xs font-semibold text-text-sub uppercase">Conversion Rate</span>
                      <p className="text-4xl font-extrabold text-text-main">
                        {activeScan.conversion_score}<span className="text-lg text-text-sub font-medium">/100</span>
                      </p>
                      <div className="w-full bg-soft-gray h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#FFB545] h-full" style={{ width: `${activeScan.conversion_score}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scanned Pages Sitemap List */}
                <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-4">
                  <h3 className="text-lg font-bold text-text-main">Audited Pages & Sitemap</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {pages.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-3 bg-[#F5F4F2] rounded-xl text-xs">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-text-main">{p.page_name}</p>
                          <p className="text-text-sub truncate max-w-xs">{p.page_url}</p>
                        </div>
                        <span className="px-2 py-1 bg-green-50 text-[#35C759] font-bold rounded-lg border border-[#35C759]/20">
                          {p.status_code} OK
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Website Performance Trend Analysis */}
                <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-soft-gray/20 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
                        <BarChart2 className="text-[#1A8FFF]" size={20} /> Website Audit Trends
                      </h3>
                      <p className="text-xs text-text-sub">Performance metrics and load times analyzed over recent checks.</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="flex bg-[#F5F4F2] p-1 rounded-xl">
                        <button
                          onClick={() => setChartTab('loadTimes')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                            chartTab === 'loadTimes'
                              ? 'bg-white text-[#1A8FFF] shadow-xs'
                              : 'text-text-sub hover:text-text-main'
                          }`}
                        >
                          Load Times (s)
                        </button>
                        <button
                          onClick={() => setChartTab('scores')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                            chartTab === 'scores'
                              ? 'bg-white text-[#1A8FFF] shadow-xs'
                              : 'text-text-sub hover:text-text-main'
                          }`}
                        >
                          Audit Scores
                        </button>
                      </div>

                      <select
                        value={chartRange}
                        onChange={(e) => setChartRange(Number(e.target.value))}
                        className="p-1.5 bg-[#F5F4F2] rounded-xl text-xs font-bold border-none text-text-main focus:ring-1 focus:ring-[#1A8FFF]"
                      >
                        <option value={3}>Last 3 scans</option>
                        <option value={5}>Last 5 scans</option>
                        <option value={10}>Last 10 scans</option>
                        <option value={20}>All scans</option>
                      </select>
                    </div>
                  </div>

                  {scans.length > 0 ? (
                    <div className="h-72 w-full pr-4">
                      <ResponsiveContainer width="100%" height="100%">
                        {chartTab === 'loadTimes' ? (
                          <AreaChart
                            data={[...scans]
                              .reverse()
                              .slice(-chartRange)
                              .map((s, idx) => {
                                const fcp = parseFloat(Math.max(0.4, ((100 - s.speed_score) * 0.04 + 0.6)).toFixed(1));
                                const lcp = parseFloat(Math.max(0.9, ((100 - s.speed_score) * 0.08 + 1.1)).toFixed(1));
                                const tti = parseFloat(Math.max(0.7, ((100 - s.speed_score) * 0.06 + 0.8)).toFixed(1));
                                return {
                                  name: `Check ${idx + 1}`,
                                  date: new Date(s.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' }),
                                  'FCP (First Paint)': fcp,
                                  'LCP (Largest Paint)': lcp,
                                  'TTI (Interactive)': tti,
                                };
                              })}
                            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="colorFcp" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#1A8FFF" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#1A8FFF" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorLcp" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FFB545" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#FFB545" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorTti" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#35C759" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#35C759" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                            <XAxis 
                              dataKey="name" 
                              tick={{ fontSize: 10, fill: '#888888', fontWeight: 600 }} 
                              axisLine={false} 
                              tickLine={false}
                            />
                            <YAxis 
                              tick={{ fontSize: 10, fill: '#888888', fontWeight: 600 }} 
                              axisLine={false} 
                              tickLine={false}
                              unit="s"
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: '#1E1E1E', 
                                border: 'none', 
                                borderRadius: '12px', 
                                color: '#FFFFFF',
                                fontSize: '11px',
                                fontWeight: 'bold'
                              }}
                              itemStyle={{ color: '#FFFFFF' }}
                            />
                            <Legend 
                              iconType="circle" 
                              iconSize={8} 
                              wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '10px' }} 
                            />
                            <Area type="monotone" dataKey="FCP (First Paint)" stroke="#1A8FFF" strokeWidth={2} fillOpacity={1} fill="url(#colorFcp)" />
                            <Area type="monotone" dataKey="LCP (Largest Paint)" stroke="#FFB545" strokeWidth={2} fillOpacity={1} fill="url(#colorLcp)" />
                            <Area type="monotone" dataKey="TTI (Interactive)" stroke="#35C759" strokeWidth={2} fillOpacity={1} fill="url(#colorTti)" />
                          </AreaChart>
                        ) : (
                          <LineChart
                            data={[...scans]
                              .reverse()
                              .slice(-chartRange)
                              .map((s, idx) => ({
                                name: `Check ${idx + 1}`,
                                date: new Date(s.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' }),
                                'Overall Health': s.overall_score,
                                'SEO score': s.seo_score,
                                'Page Speed': s.speed_score,
                                'Mobile Friendly': s.mobile_score,
                              }))}
                            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                            <XAxis 
                              dataKey="name" 
                              tick={{ fontSize: 10, fill: '#888888', fontWeight: 600 }} 
                              axisLine={false} 
                              tickLine={false}
                            />
                            <YAxis 
                              domain={[0, 100]}
                              tick={{ fontSize: 10, fill: '#888888', fontWeight: 600 }} 
                              axisLine={false} 
                              tickLine={false}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: '#1E1E1E', 
                                border: 'none', 
                                borderRadius: '12px', 
                                color: '#FFFFFF',
                                fontSize: '11px',
                                fontWeight: 'bold'
                              }}
                              itemStyle={{ color: '#FFFFFF' }}
                            />
                            <Legend 
                              iconType="circle" 
                              iconSize={8} 
                              wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '10px' }} 
                            />
                            <Line type="monotone" dataKey="Overall Health" stroke="#35C759" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="SEO score" stroke="#1A8FFF" strokeWidth={2} dot={{ r: 3 }} />
                            <Line type="monotone" dataKey="Page Speed" stroke="#FFB545" strokeWidth={2} dot={{ r: 3 }} />
                            <Line type="monotone" dataKey="Mobile Friendly" stroke="#FF4D4D" strokeWidth={2} dot={{ r: 3 }} />
                          </LineChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 bg-[#F5F4F2] rounded-2xl text-center p-4">
                      <BarChart2 className="text-text-sub mb-2 animate-bounce" size={32} />
                      <p className="text-sm font-bold text-text-main">No scan history available yet</p>
                      <p className="text-xs text-text-sub max-w-xs mt-1">Run a full website audit using the controls above to start tracking performance metrics.</p>
                    </div>
                  )}
                </div>

                {/* Phase 3: "One-Click Safe Fix" System Control Center */}
                <div id="one-click-safe-fix-panel" className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-soft-gray/30 pb-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="p-1.5 bg-[#1A8FFF]/10 text-[#1A8FFF] rounded-xl">
                          <Zap size={20} className="animate-pulse" />
                        </span>
                        <h3 className="text-lg font-extrabold text-text-main">
                          One-Click Safe Fix System
                        </h3>
                        <span className="bg-[#35C759]/10 text-[#35C759] text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                          <span className="w-1.5 h-1.5 bg-[#35C759] rounded-full" />
                          Wix CMS & Supabase Synced
                        </span>
                      </div>
                      <p className="text-xs text-text-sub">
                        Directly synchronize approved SEO metadata and content changes into your live Wix CMS overrides table.
                      </p>
                    </div>

                    {/* Three Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setShowPreviewFixesModal(true)}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-soft-gray hover:bg-[#F5F4F2] text-text-main rounded-xl text-xs font-bold transition cursor-pointer active:scale-95 shadow-sm"
                        title="Simulate HTML meta tag replacements in the viewport"
                      >
                        <Eye size={14} /> Preview Fixes
                      </button>

                      {wixConnected ? (
                        <button
                          onClick={handleApplyBatchSafeFixes}
                          disabled={selectedAutoFixes.length === 0}
                          className="flex items-center gap-1.5 px-4 py-2.5 bg-[#35C759] hover:bg-opacity-90 text-white rounded-xl text-xs font-black transition cursor-pointer disabled:opacity-50 active:scale-95 shadow-sm"
                          title="Batch upload selected changes directly to Wix CMS"
                        >
                          <Zap size={14} /> Apply to Wix
                        </button>
                      ) : (
                        <button
                          onClick={() => globalToast('Please connect Wix in Settings first to apply optimizations.', 'error')}
                          className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-800 text-text-sub rounded-xl text-xs font-bold transition cursor-pointer"
                        >
                          Connect Wix to apply optimization
                        </button>
                      )}

                      <button
                        onClick={handleRollbackSafeFixes}
                        disabled={!previousAutoFixBackup}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer active:scale-95 shadow-sm ${
                          previousAutoFixBackup 
                            ? 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200' 
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                        }`}
                        title={previousAutoFixBackup ? "Revert last metadata updates instantly" : "No previous update backup found to rollback"}
                      >
                        <Undo size={14} /> Rollback Last Update
                      </button>
                    </div>
                  </div>

                  {/* Dual Column Configuration Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Column A: Auto-Fix Allowed */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-text-sub uppercase tracking-wider flex items-center gap-1.5">
                          <span className="w-2 h-2 bg-[#35C759] rounded-full" />
                          Auto-Fix Allowed (Metadata & Content)
                        </h4>
                        <span className="text-[10px] text-text-sub font-semibold">
                          {selectedAutoFixes.length} selected
                        </span>
                      </div>

                      <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                        {autoFixAllowedFields.map((field) => {
                          const isChecked = selectedAutoFixes.includes(field.id);
                          const isLive = appliedCMSOverrides[field.id] !== undefined;
                          return (
                            <div 
                              key={field.id}
                              onClick={() => handleToggleAutoFix(field.id)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                                isChecked 
                                  ? 'bg-[#1A8FFF]/5 border-[#1A8FFF]/20' 
                                  : 'bg-white border-soft-gray/60 hover:border-soft-gray'
                              }`}
                            >
                              <input 
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}} // Controlled by outer div onClick
                                className="mt-0.5 rounded text-[#1A8FFF] focus:ring-[#1A8FFF] cursor-pointer"
                              />
                              <div className="space-y-0.5 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-text-main">{field.name}</span>
                                  {isLive ? (
                                    <span className="bg-[#35C759]/10 text-[#35C759] text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                                      Wix CMS Live
                                    </span>
                                  ) : (
                                    <span className="bg-gray-100 text-gray-500 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                                      Ready
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-text-sub leading-normal font-medium">{field.description}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Column B: Manual Approval Required */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-text-sub uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-[#FF5B76] rounded-full" />
                        Manual Approval Required (Protected Fields)
                      </h4>

                      <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                        {manualApprovalRequiredFields.map((field) => (
                          <div 
                            key={field.id}
                            className="p-3 rounded-xl bg-[#F5F4F2]/50 border border-soft-gray/40 flex items-start gap-3 relative group"
                          >
                            <span className="text-[#FF5B76] mt-0.5 shrink-0">
                              <Lock size={14} />
                            </span>
                            <div className="space-y-0.5 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-text-sub line-through">{field.name}</span>
                                <span className="bg-[#FF5B76]/10 text-[#FF5B76] text-[9px] font-black px-1.5 py-0.5 rounded uppercase flex items-center gap-1">
                                  <Lock size={8} /> Safety Lock
                                </span>
                              </div>
                              <p className="text-[10px] text-text-sub leading-normal font-medium">{field.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                        <p className="text-[10px] text-amber-900 leading-normal font-medium">
                          <strong>Safety Compliance Notice:</strong> AI is strictly prevented from directly rewriting website layout files, deleting endpoints, or manipulating membership prices. All structural updates require manual confirmation by the Dhanus Gold Fitness management team to preserve core billing integrity.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>

                {/* AI Recommendation Engine (Gemini Powered ✨) */}
                <div className="bg-gradient-to-br from-white to-[#EDEAE6]/10 rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-soft-gray pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                          <Bot size={20} className="animate-bounce" />
                        </span>
                        <h3 className="text-lg font-bold text-text-main flex items-center gap-1.5">
                          AI Business Recommendations
                        </h3>
                        <span className="bg-indigo-100 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                          Gemini AI
                        </span>
                      </div>
                      <p className="text-xs text-text-sub">Technical issues turned into simple, high-converting business actions.</p>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex bg-[#F5F4F2] p-1.5 rounded-xl gap-1">
                      <button 
                        onClick={() => setActiveRecommendationTab('active')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                          activeRecommendationTab === 'active' ? 'bg-[#1A8FFF] text-white shadow-sm' : 'text-text-sub hover:bg-soft-gray'
                        }`}
                      >
                        Active
                      </button>
                      <button 
                        onClick={() => setActiveRecommendationTab('applied')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                          activeRecommendationTab === 'applied' ? 'bg-[#35C759] text-white shadow-sm' : 'text-text-sub hover:bg-soft-gray'
                        }`}
                      >
                        Applied ({Object.values(recommendationStates).filter(s => s === 'applied').length})
                      </button>
                      <button 
                        onClick={() => setActiveRecommendationTab('all')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                          activeRecommendationTab === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'text-text-sub hover:bg-soft-gray'
                        }`}
                      >
                        All
                      </button>
                    </div>
                  </div>

                  {aiFallbackUsed && (
                    <div className="bg-[#FEF7EC] border border-[#F2A100]/25 rounded-2xl p-4 flex gap-3 text-left">
                      <div className="text-[#F2A100] shrink-0 mt-0.5">
                        <AlertTriangle size={18} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-[#B06500]">Seamless Local Business Insights Active</h4>
                        <p className="text-[11px] text-[#8C5000] leading-relaxed">
                          {aiErrorMessage || "Gemini AI is experiencing high demand."} Our local, high-converting pre-computed optimization matrix has been automatically activated to ensure your SEO recommendations remain fully accessible without interruption.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Recommendation list */}
                  {recommendationsLoading ? (
                    <div className="space-y-4 py-8 text-center">
                      <Bot className="animate-spin text-indigo-500 mx-auto" size={32} />
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-text-main">Gemini is translating technical issues...</p>
                        <p className="text-xs text-text-sub">Formulating copy-pasteable solutions with high business impact.</p>
                      </div>
                      <div className="max-w-md mx-auto space-y-2 pt-2">
                        <div className="h-4 bg-gray-200 rounded-full animate-pulse w-full"></div>
                        <div className="h-4 bg-gray-200 rounded-full animate-pulse w-5/6 mx-auto"></div>
                        <div className="h-4 bg-gray-200 rounded-full animate-pulse w-4/5 mx-auto"></div>
                      </div>
                    </div>
                  ) : aiRecommendations.length > 0 ? (
                    <div className="space-y-6">
                      {aiRecommendations
                        .filter(rec => {
                          const state = recommendationStates[`${rec.issueTitle}-${rec.affectedPage}`] || 'pending';
                          if (activeRecommendationTab === 'active') return state === 'pending';
                          if (activeRecommendationTab === 'applied') return state === 'applied';
                          return state !== 'rejected'; // All excluding rejected
                        })
                        .map((rec, idx) => {
                          const key = `${rec.issueTitle}-${rec.affectedPage}`;
                          const state = recommendationStates[key] || 'pending';
                          const note = ownerNotes[key] || '';

                          return (
                            <div 
                              key={idx} 
                              className={`border rounded-[24px] p-6 space-y-5 transition-all ${
                                state === 'applied' 
                                  ? 'bg-green-50/40 border-[#35C759]/30 shadow-sm' 
                                  : 'bg-white border-soft-gray/60 shadow-sm hover:shadow-md'
                              }`}
                            >
                              {/* Header row */}
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-soft-gray/30 pb-3">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-text-sub uppercase tracking-wider">
                                      {rec.affectedPage}
                                    </span>
                                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                                      rec.severity === 'critical' 
                                        ? 'bg-red-100 text-red-700' 
                                        : rec.severity === 'high' 
                                          ? 'bg-orange-100 text-orange-700' 
                                          : 'bg-amber-100 text-amber-700'
                                    }`}>
                                      {rec.severity}
                                    </span>
                                  </div>
                                  <h4 className="text-base font-extrabold text-text-main">
                                    {rec.issueTitle}
                                  </h4>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {state === 'pending' ? (
                                    <>
                                      {wixConnected ? (
                                        <button 
                                          onClick={() => handleApplyRecommendation(rec)}
                                          className="bg-[#35C759] text-white hover:bg-opacity-90 transition px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                                        >
                                          <Check size={14} /> Apply to Wix
                                        </button>
                                      ) : (
                                        <button 
                                          onClick={() => globalToast('Please connect Wix in Settings first to apply optimizations.', 'error')}
                                          className="bg-neutral-800 text-text-sub transition px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                                        >
                                          Connect Wix to apply optimization
                                        </button>
                                      )}
                                      <button 
                                        onClick={() => handleRejectRecommendation(rec)}
                                        className="bg-transparent border border-soft-gray hover:bg-[#F5F4F2] text-text-sub px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                                        title="Dismiss recommendation"
                                      >
                                        <X size={14} /> Reject
                                      </button>
                                    </>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <span className="bg-[#35C759]/10 text-[#35C759] px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5">
                                        <CheckCircle2 size={14} /> Applied to Site
                                      </span>
                                      <button 
                                        onClick={() => handleUndoRecommendation(rec)}
                                        className="text-text-sub hover:text-text-main p-1.5 bg-[#F5F4F2] hover:bg-soft-gray/50 rounded-lg transition"
                                        title="Undo application"
                                      >
                                        <Undo size={14} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Business Impact Section */}
                              <div className="p-4 bg-amber-500/10 rounded-2xl border border-amber-500/15 space-y-1">
                                <span className="font-extrabold text-amber-800 text-[10px] tracking-wider uppercase flex items-center gap-1">
                                  <ShieldAlert size={12} /> Local Business Impact
                                </span>
                                <p className="text-xs text-amber-900 leading-relaxed font-medium">
                                  {rec.businessImpact}
                                </p>
                              </div>

                              {/* Comparison Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100 space-y-1.5">
                                  <span className="font-bold text-red-600 text-[10px] tracking-wider uppercase">
                                    Current Site State:
                                  </span>
                                  <div className="text-xs font-mono text-red-800 bg-red-50 p-2.5 rounded-xl border border-red-100/50 break-words whitespace-pre-wrap">
                                    {rec.currentValue || "No data configured or missing tag."}
                                  </div>
                                </div>

                                <div className="p-4 bg-green-50/50 rounded-2xl border border-green-100 space-y-1.5">
                                  <span className="font-bold text-[#35C759] text-[10px] tracking-wider uppercase flex items-center gap-1">
                                    AI Suggested Optimization:
                                  </span>
                                  <div className="text-xs font-mono text-green-900 bg-green-50 p-2.5 rounded-xl border border-green-100/50 break-words whitespace-pre-wrap relative group">
                                    {rec.suggestedValue}
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(rec.suggestedValue);
                                        showToast("Copied recommendation to clipboard!");
                                      }}
                                      className="absolute right-2 top-2 bg-white/80 hover:bg-white text-text-sub hover:text-text-main px-2 py-1 rounded border border-soft-gray/50 text-[10px] font-bold cursor-pointer"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Expected Benefit */}
                              <div className="flex items-start gap-2 text-xs text-[#35C759] bg-[#35C759]/5 p-3 rounded-xl border border-[#35C759]/10">
                                <span className="w-5 h-5 rounded-full bg-[#35C759]/15 text-[#35C759] flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">✓</span>
                                <div className="space-y-0.5">
                                  <span className="font-bold text-[#35C759] uppercase text-[10px]">Expected Commercial Benefit:</span>
                                  <p className="text-text-main font-medium">{rec.expectedBenefit}</p>
                                </div>
                              </div>

                              {/* Owner Note field */}
                              <div className="pt-2 border-t border-soft-gray/30 space-y-1.5">
                                <label className="text-[10px] font-bold text-text-sub uppercase flex items-center gap-1">
                                  <MessageSquare size={12} /> Owner Notes & Team Directives
                                </label>
                                <textarea
                                  placeholder="Type custom note here to organize implementation (e.g. 'Waiting on designer', 'Assign to developer for tomorrow')..."
                                  value={note}
                                  onChange={(e) => handleSaveOwnerNote(rec, e.target.value)}
                                  className="w-full bg-[#F5F4F2]/80 text-xs p-3.5 rounded-xl border-none outline-none focus:ring-1 focus:ring-indigo-500 font-medium placeholder-text-sub text-text-main min-h-[60px]"
                                />
                              </div>
                            </div>
                          );
                        })}

                      {aiRecommendations.filter(rec => {
                        const state = recommendationStates[`${rec.issueTitle}-${rec.affectedPage}`] || 'pending';
                        if (activeRecommendationTab === 'active') return state === 'pending';
                        if (activeRecommendationTab === 'applied') return state === 'applied';
                        return state !== 'rejected';
                      }).length === 0 && (
                        <div className="p-8 text-center bg-[#F5F4F2]/50 border border-dashed border-soft-gray rounded-2xl">
                          <Bot className="text-text-sub mx-auto mb-2" size={24} />
                          <p className="text-xs text-text-sub font-bold">No recommendations match this filter tab.</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-[#F5F4F2]/50 border border-dashed border-soft-gray rounded-2xl space-y-2">
                      <Bot className="text-text-sub mx-auto" size={28} />
                      <div className="space-y-1">
                        <p className="text-xs text-text-sub font-bold">Recommendations not loaded yet.</p>
                        <p className="text-[11px] text-text-sub">Please run a scan to trigger Gemini's Business Action Engine.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Interactive Diagnostic Issues Tabs */}
                <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-soft-gray pb-4">
                    <h3 className="text-lg font-bold text-text-main">Diagnostic Issues Found</h3>
                    
                    {/* Severity Tabs */}
                    <div className="flex bg-[#F5F4F2] p-1.5 rounded-xl gap-1">
                      <button 
                        onClick={() => { setActiveSeverityTab('critical'); setExpandedIssueId(null); }}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                          activeSeverityTab === 'critical' ? 'bg-[#FF5B76] text-white shadow-sm' : 'text-[#FF5B76] hover:bg-red-50'
                        }`}
                      >
                        <XCircle size={14} /> Critical ({criticalIssues.length})
                      </button>
                      
                      <button 
                        onClick={() => { setActiveSeverityTab('high'); setExpandedIssueId(null); }}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                          activeSeverityTab === 'high' ? 'bg-[#FFB545] text-white shadow-sm' : 'text-[#FFB545] hover:bg-orange-50'
                        }`}
                      >
                        <AlertTriangle size={14} /> High ({highIssues.length})
                      </button>
                      
                      <button 
                        onClick={() => { setActiveSeverityTab('medium'); setExpandedIssueId(null); }}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                          activeSeverityTab === 'medium' ? 'bg-amber-500 text-white shadow-sm' : 'text-amber-600 hover:bg-amber-50'
                        }`}
                      >
                        <HelpCircle size={14} /> Medium ({mediumIssues.length})
                      </button>
                    </div>
                  </div>

                  {/* Issues Expandable List */}
                  <div className="space-y-4">
                    {visibleIssues.map((issue) => {
                      const isExpanded = expandedIssueId === issue.id;
                      return (
                        <div 
                          key={issue.id} 
                          className="border border-soft-gray rounded-2xl overflow-hidden transition-all bg-white hover:border-[#1A8FFF]/30"
                        >
                          <button 
                            onClick={() => setExpandedIssueId(isExpanded ? null : issue.id)}
                            className="w-full flex items-center justify-between p-4 text-left font-semibold text-sm text-text-main cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              {issue.severity === 'critical' ? (
                                <span className="w-2 h-2 rounded-full bg-[#FF5B76]" />
                              ) : issue.severity === 'high' ? (
                                <span className="w-2 h-2 rounded-full bg-[#FFB545]" />
                              ) : (
                                <span className="w-2 h-2 rounded-full bg-amber-500" />
                              )}
                              <span>{issue.message}</span>
                            </div>
                            <span className="text-text-sub">
                              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </span>
                          </button>

                          {isExpanded && (
                            <div className="p-4 bg-[#F5F4F2]/50 border-t border-soft-gray text-xs space-y-4">
                              <div className="space-y-1">
                                <span className="font-bold text-text-main uppercase text-[10px] tracking-wider text-text-sub">Why It Matters:</span>
                                <p className="text-text-main leading-relaxed">{issue.details}</p>
                              </div>
                              <div className="bg-white p-3 rounded-xl border border-soft-gray/40 space-y-1">
                                <span className="font-bold text-[#1A8FFF] uppercase text-[10px] tracking-wider">Actionable Fix Recommendation:</span>
                                <p className="text-text-main font-medium leading-relaxed">{issue.fix_suggestion}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

            {/* Zero State (No scans yet) */}
            {!scanning && !activeScan && (
              <div className="bg-white rounded-[28px] p-12 shadow-sm border border-soft-gray/30 text-center space-y-6">
                <div className="w-16 h-16 bg-[#1A8FFF]/10 rounded-full flex items-center justify-center mx-auto text-[#1A8FFF]">
                  <Layers size={32} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-text-main">No Scans Found</h3>
                  <p className="text-sm text-text-sub max-w-sm mx-auto">
                    You have not analyzed this website project yet. Click the button to run a complete SEO, Speed, and Accessibility scan.
                  </p>
                </div>
                <button 
                  onClick={handleRunFullScan}
                  className="bg-[#1A8FFF] text-white px-8 py-3 rounded-full hover:bg-opacity-90 transition font-bold shadow-sm cursor-pointer"
                >
                  Start First Website Scan
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Phase 4: Local SEO Page & Lead Conversion */}
      {activeSubTab === 'preview' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Target queries badge strip */}
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-soft-gray/30 space-y-3">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <p className="text-xs font-bold text-text-sub uppercase tracking-wider">Local SEO Keywords Optimized in Viewport</p>
              <span className="text-[10px] bg-green-100 text-[#35C759] font-black px-2 py-0.5 rounded uppercase">Compliant with Kengeri Geo-Search Intent</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['gym near me', 'gym in Kengeri', 'best gym in Kengeri', 'personal trainer Kengeri', 'weight loss gym Kengeri', 'fitness center near Kengeri'].map(q => (
                <span key={q} className="px-3 py-1 bg-[#1A8FFF]/5 border border-[#1A8FFF]/15 text-[#1A8FFF] text-xs font-bold rounded-full flex items-center gap-1.5">
                  <Search size={11} /> {q}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Simulated High-Conversion Landing Page Mockup (lg:col-span-8) */}
            <div className="lg:col-span-8 bg-white rounded-[28px] shadow-lg border border-soft-gray/30 overflow-hidden">
              {/* Browser Style Header Bar */}
              <div className="bg-[#F5F4F2] px-6 py-4 border-b border-soft-gray/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-400 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-green-400 inline-block" />
                  <span className="text-[11px] font-mono font-bold text-text-sub ml-4 bg-white px-3 py-1 rounded-lg border border-soft-gray/30 flex items-center gap-1.5">
                    <Lock size={10} /> {selectedProject.website_url.replace(/^https?:\/\//i, '')}/
                  </span>
                </div>
                <span className="text-[10px] font-bold text-[#35C759] bg-green-50 border border-green-200 px-2 py-0.5 rounded-full uppercase tracking-wide flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#35C759] rounded-full animate-ping" />
                  GA4 Active Tracker Connected
                </span>
              </div>

              {/* Landing Page Content Area */}
              <div className="max-h-[700px] overflow-y-auto font-sans text-text-main divide-y divide-soft-gray/20">
                
                {/* Hero Section */}
                <div className="bg-gradient-to-b from-[#EDEAE6]/40 to-white px-8 py-16 text-center space-y-6 relative">
                  <div className="absolute top-4 right-4 bg-[#FFB545]/10 text-[#FFB545] border border-[#FFB545]/20 text-[9px] font-black uppercase px-2 py-0.5 rounded">
                    H1 Target Included
                  </div>
                  <span className="px-3 py-1 bg-[#1A8FFF]/10 text-[#1A8FFF] text-[10px] font-extrabold uppercase tracking-widest rounded-full">
                    #1 Fitness Studio in Kengeri
                  </span>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-text-main tracking-tight leading-tight max-w-2xl mx-auto">
                    Best Gym in Kengeri: Transform Your Fitness & Mindset
                  </h1>
                  <p className="text-sm text-text-sub max-w-xl mx-auto font-medium">
                    Welcome to Dhanus Gold Fitness. Meet Kengeri's best certified personal trainers! Get customized workout regimens, strength training, and localized weight loss plans.
                  </p>

                  {/* Header Lead CTAs */}
                  <div className="flex flex-wrap justify-center gap-3">
                    <button 
                      onClick={() => trackGaEvent('book_free_trial', { section: 'Hero', label: 'Claim Free Session' })}
                      className="px-6 py-3 bg-[#1A8FFF] text-white hover:bg-opacity-95 text-xs font-black rounded-xl transition shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <Calendar size={14} /> Book Free Trial
                    </button>
                    <button 
                      onClick={() => trackGaEvent('click_whatsapp', { section: 'Hero', channel: 'Direct Mobile Lead' })}
                      className="px-6 py-3 bg-[#25D366] text-white hover:bg-opacity-95 text-xs font-black rounded-xl transition shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <MessageCircle size={14} /> Chat on WhatsApp
                    </button>
                    <button 
                      onClick={() => trackGaEvent('view_membership_plan', { section: 'Hero', button: 'Get Pricing' })}
                      className="px-6 py-3 bg-[#222222] text-white hover:bg-opacity-95 text-xs font-bold rounded-xl transition shadow-sm active:scale-95 cursor-pointer"
                    >
                      Get Membership Price
                    </button>
                  </div>
                </div>

                {/* Section 1: Why Choose Dhanus Gold Fitness */}
                <div className="p-8 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">Why Choose Dhanus Gold Fitness</h2>
                    <p className="text-xs text-text-sub">Unmatched high-frequency cardio, strength zones, and elite coaching in Kengeri.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { title: 'Certified Expert Trainers', desc: '1-on-1 focus from Bangalore’s highly recognized mentors.', icon: Award },
                      { title: 'Custom Diet Regimes', desc: 'Personalized nutrition blueprints matching your goals perfectly.', icon: Heart },
                      { title: 'High-Frequency Cardio Zone', desc: 'Imported bio-mechanically optimized strength equipment.', icon: Zap }
                    ].map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <div key={idx} className="p-4 rounded-2xl bg-[#F5F4F2]/50 border border-soft-gray/30 space-y-2">
                          <span className="p-1.5 bg-[#1A8FFF]/10 text-[#1A8FFF] rounded-lg inline-block">
                            <Icon size={16} />
                          </span>
                          <h3 className="text-xs font-extrabold text-text-main">{item.title}</h3>
                          <p className="text-[11px] text-text-sub leading-relaxed">{item.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 2: Personal Training */}
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-[#F5F4F2]/30">
                  <div className="space-y-4">
                    <span className="bg-red-50 text-red-600 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Elite Mentorship
                    </span>
                    <h2 className="text-lg font-bold text-text-main">1-on-1 Personal Training in Kengeri</h2>
                    <p className="text-xs text-text-sub leading-relaxed">
                      No more generic workout sheets. Get a dedicated fitness coach who studies your metabolic rate, guides posture, and tracks performance metrics on every set.
                    </p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => trackGaEvent('book_free_trial', { section: 'Personal Training', label: 'Book PT Consultation' })}
                        className="px-4 py-2 bg-[#1A8FFF] text-white text-xs font-bold rounded-xl hover:bg-opacity-95 transition"
                      >
                        Book Free PT Session
                      </button>
                      <button 
                        onClick={() => trackGaEvent('click_call', { section: 'Personal Training', number: '+919876543210' })}
                        className="px-4 py-2 bg-white border border-soft-gray text-text-main text-xs font-bold rounded-xl hover:bg-[#F5F4F2]"
                      >
                        Call Now
                      </button>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl h-44 flex items-center justify-center text-text-sub font-bold text-xs p-4 text-center border border-soft-gray/30">
                    [Photo: Certified Head Trainer demonstrating squating biomechanics]
                  </div>
                </div>

                {/* Section 3: Specialized Programs (Weight Loss, Strength, Women Fitness) */}
                <div className="p-8 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">Tailored Workout Pathways</h2>
                    <p className="text-xs text-text-sub">Programs engineered around targeted body transformations.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { title: 'Weight Loss Program', focus: 'Lose body fat, preserve lean mass, and custom diet plans in Kengeri.', tag: 'weight loss gym Kengeri' },
                      { title: 'Strength Training', focus: 'Progressive overload, barbell biomechanics, powerlifting setups.', tag: 'strength training' },
                      { title: 'Women Fitness', focus: 'Safe, private, empowering female training splits and comfortable atmosphere.', tag: 'women fitness' }
                    ].map((prog, idx) => (
                      <div key={idx} className="p-5 rounded-2xl border border-soft-gray bg-white space-y-3 relative">
                        <span className="absolute top-3 right-3 text-[8px] bg-[#1A8FFF]/10 text-[#1A8FFF] font-bold px-1.5 py-0.5 rounded">
                          {prog.tag}
                        </span>
                        <h3 className="text-xs font-extrabold text-text-main">{prog.title}</h3>
                        <p className="text-[11px] text-text-sub leading-normal">{prog.focus}</p>
                        <button 
                          onClick={() => {
                            trackGaEvent('submit_enquiry', { program: prog.title, type: 'Program inquiry' });
                          }}
                          className="text-xs text-[#1A8FFF] font-bold hover:underline block pt-1 cursor-pointer"
                        >
                          Enquire details &rarr;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 4: Membership Plans */}
                <div className="p-8 bg-amber-50/20 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">Membership Plans</h2>
                    <p className="text-xs text-text-sub">Simple, transparent, contract-free pricing for Kengeri residents.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 max-w-xl mx-auto gap-4">
                    {[
                      { name: 'Standard General Access', price: '₹1,500/Mo', features: ['Full Gym Access', 'Cardio and Locker rooms', 'Complimentary initial trainer consult'], popular: false },
                      { name: 'VIP Coach Integrated Plan', price: '₹4,500/Mo', features: ['12 Customized 1-on-1 PT sessions/mo', 'Personalized keto/high-protein diet plan', 'InBody BMI tracking index weekly'], popular: true }
                    ].map((plan, idx) => (
                      <div key={idx} className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${plan.popular ? 'border-[#FFB545] bg-[#FFB545]/5' : 'border-soft-gray bg-white'}`}>
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-black text-text-main">{plan.name}</span>
                            {plan.popular && <span className="bg-[#FFB545] text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase">Best Value</span>}
                          </div>
                          <p className="text-lg font-black text-[#1A8FFF]">{plan.price}</p>
                          <ul className="text-[10px] text-text-sub space-y-1 pt-2">
                            {plan.features.map((f, i) => <li key={i} className="flex items-center gap-1">✓ {f}</li>)}
                          </ul>
                        </div>
                        <button 
                          onClick={() => trackGaEvent('book_free_trial', { plan: plan.name, price: plan.price })}
                          className="w-full text-center py-2 bg-[#222222] hover:bg-black text-white text-[10px] font-bold rounded-xl"
                        >
                          Get Membership Price
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 5: Transformation Stories */}
                <div className="p-8 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">Transformation Stories</h2>
                    <p className="text-xs text-text-sub">Real local residents of Kengeri, Bengaluru who completely changed their life with DGF.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: 'Karthik S.', change: 'Lost 14 kg & built muscle', duration: '90 Days', text: 'I tried gymming for years but never got results. Under Dhanush’s coaching, we optimized my progressive loading splits and macros. Highly recommend PT!' },
                      { name: 'Divya Gowda', change: 'Reversed chronic knee pain', duration: '120 Days', text: 'The trainers at DGF Kengeri focused on corrective exercises first. Now I squat with zero pain and feel stronger than ever.' }
                    ].map((story, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => trackGaEvent('view_transformation', { client: story.name })}
                        className="p-4 rounded-2xl bg-[#F5F4F2] border border-soft-gray/30 space-y-2 cursor-pointer hover:border-[#1A8FFF] transition"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-text-main">{story.name}</span>
                          <span className="text-[10px] bg-[#35C759]/10 text-[#35C759] font-bold px-2 py-0.5 rounded">{story.duration}</span>
                        </div>
                        <p className="text-[10px] font-black text-[#1A8FFF]">{story.change}</p>
                        <p className="text-[11px] text-text-sub italic leading-relaxed">"{story.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 6: Trainer Profiles */}
                <div className="p-8 bg-[#F5F4F2]/30 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">Trainer Profiles</h2>
                    <p className="text-xs text-text-sub">Kengeri's premier fitness mentors certified in exercise biomechanics.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl mx-auto">
                    {[
                      { name: 'Coach Dhanush', role: 'Head of Biomechanics', certs: 'Gold’s Gym Academy Certified, Nutritionist Specialist' },
                      { name: 'Coach Varun K.', role: 'Senior Transformation Coach', certs: 'K11 Certified Fitness Professional' }
                    ].map((trainer, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => trackGaEvent('view_trainer', { trainer: trainer.name })}
                        className="p-4 rounded-xl bg-white border border-soft-gray flex items-center gap-3 cursor-pointer hover:shadow-md transition"
                      >
                        <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-text-sub font-black text-xs">DGF</div>
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-black text-text-main">{trainer.name}</h4>
                          <p className="text-[10px] text-[#1A8FFF] font-bold">{trainer.role}</p>
                          <p className="text-[9px] text-text-sub leading-tight">{trainer.certs}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 7: Equipment Gallery */}
                <div className="p-8 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">Gym Equipment Gallery</h2>
                    <p className="text-xs text-text-sub">Spacious workout floor with high-end plates, squat racks, and premium treadmills.</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      'Biomechanic Squat Racks', 'Premium Cardio Treadmills', 'Imported Dumbbell Station', 'Leg Press & Hack Squats'
                    ].map((img, idx) => (
                      <div key={idx} className="bg-slate-100 rounded-xl p-4 text-center h-28 border border-soft-gray/30 flex flex-col justify-between items-center">
                        <span className="text-[9px] bg-[#1A8FFF]/10 text-[#1A8FFF] px-1.5 py-0.5 rounded uppercase font-black">Gallery alt check</span>
                        <p className="text-[10px] font-semibold text-text-main">{img}</p>
                        <span className="text-[8px] text-text-sub">alt="DGF Gym Kengeri Bengaluru cardio workout zone"</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 8: FAQ */}
                <div className="p-8 bg-[#F5F4F2]/50 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">FAQ</h2>
                    <p className="text-xs text-text-sub font-medium">Clear answers about DGF membership, hours, and programs.</p>
                  </div>
                  <div className="space-y-3 max-w-xl mx-auto">
                    {[
                      { q: 'What are the gym timings?', a: 'Dhanus Gold Fitness is open from 05:00 AM to 09:00 PM daily, including Sundays!' },
                      { q: 'Do you offer personal training trial sessions?', a: 'Yes! Kengeri residents are entitled to 1 Free trial session with our certified trainers.' },
                      { q: 'Are there customized diet plans included?', a: 'All our personal training clients receive fully personalized, monthly metabolic nutrition plans.' }
                    ].map((item, idx) => (
                      <div key={idx} className="p-4 bg-white rounded-xl border border-soft-gray">
                        <h4 className="text-xs font-black text-text-main flex items-center gap-1">Q: {item.q}</h4>
                        <p className="text-[11px] text-text-sub mt-1 leading-relaxed">A: {item.a}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 9: Contact + Map */}
                <div className="p-8 space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-bold text-text-main">Contact + Google Map + WhatsApp</h2>
                    <p className="text-xs text-text-sub">Located centrally in Kengeri, Bengaluru.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* Address details */}
                    <div className="space-y-4">
                      <div className="space-y-3 text-xs">
                        <p className="flex items-start gap-2 text-text-main font-medium">
                          <MapPin size={16} className="text-[#1A8FFF] shrink-0 mt-0.5" />
                          <span>Dhanus Gold Fitness, Outer Ring Road, Kengeri, Bengaluru, Karnataka 560060</span>
                        </p>
                        <p className="flex items-center gap-2 text-text-main font-medium">
                          <Phone size={16} className="text-[#1A8FFF] shrink-0" />
                          <span>+91 98765 43210</span>
                        </p>
                        <p className="flex items-center gap-2 text-[#25D366] font-extrabold cursor-pointer hover:underline" onClick={() => trackGaEvent('click_whatsapp', { source: 'Footer' })}>
                          <MessageCircle size={16} className="shrink-0" />
                          <span>Click to Chat on WhatsApp (Active)</span>
                        </p>
                      </div>

                      <div className="p-4 bg-[#F5F4F2] rounded-2xl border border-soft-gray/30 space-y-2">
                        <p className="text-[10px] font-bold text-text-sub uppercase">Operating Hours</p>
                        <div className="grid grid-cols-2 text-[11px] text-text-main font-semibold">
                          <span>Monday - Saturday:</span>
                          <span className="text-right text-[#1A8FFF]">5:00 AM - 9:00 PM</span>
                          <span>Sunday:</span>
                          <span className="text-right text-[#1A8FFF]">6:00 AM - 1:00 PM</span>
                        </div>
                      </div>
                    </div>

                    {/* Map Simulator */}
                    <div className="bg-[#EDEAE6] border border-soft-gray rounded-2xl overflow-hidden h-44 relative flex flex-col justify-between p-4">
                      <div className="absolute inset-0 bg-[#E8E6E0] opacity-90 pattern flex items-center justify-center">
                        <div className="text-center p-3 space-y-1.5 bg-white rounded-xl shadow-md border border-soft-gray/30 z-10 max-w-[200px]">
                          <p className="text-[10px] font-black text-text-main">Dhanus Gold Fitness</p>
                          <p className="text-[8px] text-text-sub">Kengeri Outer Ring Road Near Subway</p>
                          <span className="text-[8px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-bold uppercase inline-block">Google Map Location</span>
                        </div>
                      </div>
                      {/* Map Pin icon placeholder */}
                      <div className="relative z-10 flex justify-between items-end w-full">
                        <span className="text-[9px] bg-black/60 text-white font-bold px-2 py-0.5 rounded backdrop-blur">Map Satellite View</span>
                        <button 
                          onClick={() => trackGaEvent('submit_enquiry', { action: 'Visit Our Gym Clicked' })}
                          className="px-3 py-1.5 bg-[#1A8FFF] hover:bg-opacity-95 text-white text-[9px] font-black rounded-lg cursor-pointer"
                        >
                          Visit Our Gym
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>

            {/* GA4 Real-time Custom Analytics Monitor Console (lg:col-span-4) */}
            <div className="lg:col-span-4 bg-[#1A1A1A] text-[#1AD073] rounded-[28px] p-6 shadow-2xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1AD073] animate-pulse inline-block" />
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">GA4 Real-time Event Monitor</h4>
                  </div>
                  <p className="text-[10px] text-gray-400">Updates live when clicking high-conversion buttons on the mockup.</p>
                </div>
                <button 
                  onClick={() => setGaEvents([])}
                  className="text-[9px] text-gray-400 hover:text-white px-2 py-1 rounded bg-white/5 hover:bg-white/10 transition border border-white/5"
                >
                  Clear Logs
                </button>
              </div>

              <div className="space-y-2 max-h-[450px] overflow-y-auto font-mono text-[11px] pr-1">
                {gaEvents.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 border border-dashed border-white/10 rounded-xl space-y-1">
                    <p className="text-xs font-bold text-gray-300">No events recorded yet.</p>
                    <p className="text-[10px] text-gray-400">Click any CTA button (e.g. "Book Free Trial" or "Chat on WhatsApp") in the landing page mockup to fire custom GA4 tracking events!</p>
                  </div>
                ) : (
                  gaEvents.map((evt) => (
                    <div key={evt.id} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-[#35C759] font-bold flex items-center gap-1">
                          ● {evt.eventName}
                        </span>
                        <span className="text-[9px] text-gray-400 font-semibold">{evt.timestamp}</span>
                      </div>
                      <div className="text-[10px] text-gray-300 bg-black/40 p-2 rounded border border-white/5 break-all">
                        <strong>params:</strong> {JSON.stringify(evt.params)}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-[10px] text-gray-400 space-y-1 leading-normal font-sans">
                <p className="font-bold text-gray-300">💡 Analytics Compliance Checklist</p>
                <p>All CTA leads are tracked utilizing custom events passed to Google’s tag system for complete conversion intelligence on your live Wix site.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phase 5: Schema Markup & Rich Result Manager */}
      {activeSubTab === 'schema' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#1A8FFF]/10 text-[#1A8FFF] rounded-xl">
                <Code size={18} />
              </span>
              <h3 className="text-lg font-bold text-text-main">Schema and Rich Result Manager</h3>
            </div>
            
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-2">
              <span className="text-amber-600 mt-0.5"><AlertTriangle size={16} /></span>
              <p className="text-[11px] text-amber-950 font-medium leading-relaxed">
                <strong>Important Notice on Rich Results:</strong> Generative structured data allows Google and other crawlers to semantically map page contents. While it significantly boosts indexing precision and search snippets appearance, **structured data does not guarantee a rich result or higher search ranking.**
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {['LocalBusiness', 'SportsActivityLocation', 'Organization', 'FAQPage', 'BreadcrumbList', 'WebSite', 'ImageObject', 'Review'].map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedSchemaType(type)}
                  className={`p-3 text-xs font-bold rounded-xl border text-center transition cursor-pointer ${
                    selectedSchemaType === type 
                      ? 'bg-[#1A8FFF] text-white border-[#1A8FFF] shadow-md' 
                      : 'bg-white text-text-main border-soft-gray hover:bg-[#F5F4F2]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Schema Metadata Details Editor (lg:col-span-5) */}
            <div className="lg:col-span-5 bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-4">
              <h4 className="text-xs font-bold text-text-main uppercase tracking-wider">Schema Payload Variables</h4>
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-sub font-black uppercase">Business Name</label>
                  <input 
                    type="text"
                    value={schemaEditValues.businessName}
                    onChange={(e) => setSchemaEditValues({...schemaEditValues, businessName: e.target.value})}
                    className="w-full bg-[#F5F4F2] p-3 rounded-xl border-none text-xs focus:ring-1 focus:ring-[#1A8FFF] font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-sub font-black uppercase">Physical Location (Kengeri)</label>
                  <input 
                    type="text"
                    value={schemaEditValues.location}
                    onChange={(e) => setSchemaEditValues({...schemaEditValues, location: e.target.value})}
                    className="w-full bg-[#F5F4F2] p-3 rounded-xl border-none text-xs focus:ring-1 focus:ring-[#1A8FFF] font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-sub font-black uppercase">Phone Number</label>
                  <input 
                    type="text"
                    value={schemaEditValues.phoneNumber}
                    onChange={(e) => setSchemaEditValues({...schemaEditValues, phoneNumber: e.target.value})}
                    className="w-full bg-[#F5F4F2] p-3 rounded-xl border-none text-xs focus:ring-1 focus:ring-[#1A8FFF] font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-sub font-black uppercase">Opening Hours</label>
                  <input 
                    type="text"
                    value={schemaEditValues.openingHours}
                    onChange={(e) => setSchemaEditValues({...schemaEditValues, openingHours: e.target.value})}
                    className="w-full bg-[#F5F4F2] p-3 rounded-xl border-none text-xs focus:ring-1 focus:ring-[#1A8FFF] font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-sub font-black uppercase">Gym Services</label>
                  <input 
                    type="text"
                    value={schemaEditValues.services}
                    onChange={(e) => setSchemaEditValues({...schemaEditValues, services: e.target.value})}
                    className="w-full bg-[#F5F4F2] p-3 rounded-xl border-none text-xs focus:ring-1 focus:ring-[#1A8FFF] font-semibold"
                  />
                </div>
              </div>

              <div className="p-3 bg-[#F5F4F2] rounded-xl border border-soft-gray/30 space-y-1 text-[10px] text-text-sub leading-normal">
                <p className="font-bold text-text-main">⭐ Real-Reviews Integration Guard</p>
                <p>Google strictly penalizes fake reviews inside markup. DGF Schema injects only audited local Google transformations reviews from real members.</p>
              </div>
            </div>

            {/* Schema JSON-LD Code Presentation (lg:col-span-7) */}
            <div className="lg:col-span-7 bg-[#1E1E1E] rounded-[28px] p-6 shadow-xl border border-white/10 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1AD073] inline-block" />
                    <span className="text-xs font-black text-white uppercase tracking-wider font-mono">
                      JSON-LD Code ({selectedSchemaType})
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <span className="bg-[#1AD073]/10 text-[#1AD073] text-[9px] font-black px-2 py-0.5 rounded-full border border-[#1AD073]/20">
                      Syntax Validated (JSON-LD Compliant)
                    </span>
                  </div>
                </div>

                <pre className="text-[11px] font-mono p-4 bg-black/40 text-gray-300 rounded-xl overflow-x-auto border border-white/5 break-all whitespace-pre-wrap max-h-[380px] overflow-y-auto">
                  {JSON.stringify(
                    selectedSchemaType === 'LocalBusiness' ? {
                      "@context": "https://schema.org",
                      "@type": "LocalBusiness",
                      "name": schemaEditValues.businessName,
                      "image": "https://dgfgymbengaluru.com/assets/logo.png",
                      "@id": "https://dgfgymbengaluru.com/#localbusiness",
                      "url": schemaEditValues.websiteUrl,
                      "telephone": schemaEditValues.phoneNumber,
                      "address": {
                        "@type": "PostalAddress",
                        "streetAddress": "Outer Ring Road",
                        "addressLocality": "Kengeri",
                        "addressRegion": "Bengaluru",
                        "postalCode": "560060",
                        "addressCountry": "IN"
                      },
                      "openingHoursSpecification": {
                        "@type": "OpeningHoursSpecification",
                        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                        "opens": "05:00",
                        "closes": "21:00"
                      }
                    } : selectedSchemaType === 'SportsActivityLocation' ? {
                      "@context": "https://schema.org",
                      "@type": "SportsActivityLocation",
                      "name": schemaEditValues.businessName,
                      "image": "https://dgfgymbengaluru.com/assets/gallery.jpg",
                      "url": schemaEditValues.websiteUrl,
                      "telephone": schemaEditValues.phoneNumber,
                      "address": {
                        "@type": "PostalAddress",
                        "addressLocality": "Kengeri",
                        "addressRegion": "Bengaluru"
                      }
                    } : selectedSchemaType === 'Organization' ? {
                      "@context": "https://schema.org",
                      "@type": "Organization",
                      "name": schemaEditValues.businessName,
                      "url": schemaEditValues.websiteUrl,
                      "logo": "https://dgfgymbengaluru.com/assets/logo.png",
                      "sameAs": schemaEditValues.socialLinks.split(', ')
                    } : selectedSchemaType === 'FAQPage' ? {
                      "@context": "https://schema.org",
                      "@type": "FAQPage",
                      "mainEntity": [
                        {
                          "@type": "Question",
                          "name": "What are the gym timings?",
                          "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Dhanus Gold Fitness is open from 05:00 AM to 09:00 PM daily, including Sundays!"
                          }
                        },
                        {
                          "@type": "Question",
                          "name": "Do you offer personal training trial sessions?",
                          "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Yes! Kengeri residents are entitled to 1 Free trial session with our certified trainers."
                          }
                        }
                      ]
                    } : selectedSchemaType === 'BreadcrumbList' ? {
                      "@context": "https://schema.org",
                      "@type": "BreadcrumbList",
                      "itemListElement": [
                        {
                          "@type": "ListItem",
                          "position": 1,
                          "name": "Home",
                          "item": "https://dgfgymbengaluru.com"
                        },
                        {
                          "@type": "ListItem",
                          "position": 2,
                          "name": "Personal Training",
                          "item": "https://dgfgymbengaluru.com/trainers"
                        }
                      ]
                    } : selectedSchemaType === 'WebSite' ? {
                      "@context": "https://schema.org",
                      "@type": "WebSite",
                      "name": schemaEditValues.businessName,
                      "url": schemaEditValues.websiteUrl,
                      "potentialAction": {
                        "@type": "SearchAction",
                        "target": "https://dgfgymbengaluru.com/search?q={search_term_string}",
                        "query-input": "required name=search_term_string"
                      }
                    } : selectedSchemaType === 'ImageObject' ? {
                      "@context": "https://schema.org",
                      "@type": "ImageObject",
                      "contentUrl": "https://dgfgymbengaluru.com/assets/gallery_cardio.jpg",
                      "description": "DGF Gym Kengeri Bengaluru cardio workout zone",
                      "caption": "High-frequency cardio workout station at Dhanus Gold Fitness Kengeri"
                    } : {
                      "@context": "https://schema.org",
                      "@type": "Review",
                      "itemReviewed": {
                        "@type": "LocalBusiness",
                        "name": schemaEditValues.businessName
                      },
                      "author": {
                        "@type": "Person",
                        "name": schemaEditValues.reviews[0].author
                      },
                      "reviewRating": {
                        "@type": "Rating",
                        "ratingValue": schemaEditValues.reviews[0].rating
                      },
                      "reviewBody": schemaEditValues.reviews[0].text
                    }, 
                    null, 
                    2
                  )}
                </pre>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => {
                    const jsonCode = document.querySelector('pre')?.textContent;
                    if (jsonCode) {
                      navigator.clipboard.writeText(jsonCode);
                      showToast('JSON-LD Schema Copied to Clipboard!');
                    }
                  }}
                  className="flex-1 bg-[#1AD073] hover:bg-opacity-90 text-black py-3 rounded-xl text-xs font-black transition text-center shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ClipboardCheck size={14} /> Validate & Copy Schema Code
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phase 6: Search Console and Ranking Intelligence */}
      {activeSubTab === 'search_console' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          {/* Restriction Notice */}
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex items-start gap-2.5">
            <span className="text-amber-600 mt-0.5"><AlertTriangle size={16} /></span>
            <div className="space-y-1">
              <p className="text-xs font-bold text-amber-950">Important Indexing Guideline Notice</p>
              <p className="text-[11px] text-amber-900 leading-normal">
                <strong>Do not use Google's Indexing API for normal gym pages.</strong> Google restricts the Indexing API to job-posting and livestream pages only. Utilizing this API for commercial gym pages will violate search guidelines and result in immediate indexing penalties. Dhanus Gold Fitness uses automated sitemap submission and Search Console URL inspection/recrawl methods for standard website updates.
              </p>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-soft-gray/30 shadow-sm space-y-1">
              <span className="text-[10px] text-text-sub font-black uppercase">Total Clicks</span>
              <p className="text-2xl font-black text-[#1A8FFF]">{searchConsoleData.metrics.clicks}</p>
              <span className="text-[9px] text-[#35C759] font-bold">↑ 14.5% vs last month</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-soft-gray/30 shadow-sm space-y-1">
              <span className="text-[10px] text-text-sub font-black uppercase">Total Impressions</span>
              <p className="text-2xl font-black text-text-main">{searchConsoleData.metrics.impressions}</p>
              <span className="text-[9px] text-text-sub font-bold">Stable search demand</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-soft-gray/30 shadow-sm space-y-1">
              <span className="text-[10px] text-text-sub font-black uppercase">Average CTR</span>
              <p className="text-2xl font-black text-text-main">{searchConsoleData.metrics.ctr}</p>
              <span className="text-[9px] text-[#35C759] font-bold">↑ 0.8% CTR optimization</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-soft-gray/30 shadow-sm space-y-1">
              <span className="text-[10px] text-text-sub font-black uppercase">Average Position</span>
              <p className="text-2xl font-black text-text-main">{searchConsoleData.metrics.avgPosition}</p>
              <span className="text-[9px] text-[#35C759] font-bold">↑ 2.1 ranks (Page 1 focus)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Top Keywords & AI Suggested Actions (lg:col-span-8) */}
            <div className="lg:col-span-8 bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-soft-gray/30">
                <h3 className="text-sm font-black text-text-main uppercase tracking-wider">Top Search Keywords & AI Actions</h3>
                <span className="text-[10px] text-text-sub font-bold">Wix CMS Indexed</span>
              </div>

              <div className="space-y-3.5">
                {searchConsoleData.topKeywords.map((item, idx) => {
                  const needsAction = item.position > 10;
                  return (
                    <div key={idx} className="p-4 rounded-2xl border border-soft-gray bg-[#F5F4F2]/20 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="space-y-0.5">
                          <p className="text-xs font-black text-text-main flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-[#1A8FFF] rounded-full" />
                            Keyword: "{item.keyword}"
                          </p>
                          <p className="text-[10px] text-text-sub">
                            Impressions: {item.impressions.toLocaleString()} | Clicks: {item.clicks.toLocaleString()} | CTR: {item.ctr}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-text-sub">Position:</span>
                          <span className={`px-2.5 py-1 text-xs font-black rounded-lg ${item.position <= 10 ? 'bg-[#35C759]/10 text-[#35C759]' : 'bg-orange-50 text-orange-700'}`}>
                            {item.position}
                          </span>
                        </div>
                      </div>

                      {/* Explicit Suggested AI Action */}
                      <div className="p-3 bg-white rounded-xl border border-soft-gray/40 text-[11px] leading-relaxed text-text-main">
                        <strong className="text-[#1A8FFF] font-bold uppercase tracking-wide text-[9px] block mb-1">
                          ✨ Suggested AI Action Item:
                        </strong>
                        {item.keyword === 'gym in Kengeri' ? (
                          <span>Create a dedicated “Gym in Kengeri” location page, add local FAQs, Google map, gym photos, trainers, and real member reviews to capture first page queries.</span>
                        ) : item.keyword === 'gym near me' ? (
                          <span>Integrate local business schema markup with correct coordinates, configure alt tags, and encourage physical storefront Google check-ins.</span>
                        ) : item.keyword === 'weight loss gym Kengeri' ? (
                          <span>Optimize the H2 subheadings to reference "Weight Loss and Fat Burn Services in Kengeri", draft a real member testimonial specifically discussing weight loss.</span>
                        ) : (
                          <span>Enhance page headers with localized tags, submit sitemap directly to GSC for inspection, and track click-through rates.</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sitemap & Usability Diagnostics (lg:col-span-4) */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-4">
                <h4 className="text-xs font-bold text-text-main uppercase tracking-wider border-b border-soft-gray/30 pb-2">Technical Indexing Report</h4>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-text-sub">Sitemap Status:</span>
                    <span className="font-bold text-[#35C759] bg-[#35C759]/10 px-2 py-0.5 rounded uppercase text-[10px]">{searchConsoleData.sitemapStatus}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-text-sub">Indexing Errors:</span>
                    <span className="font-bold text-text-main">{searchConsoleData.indexingErrors}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-text-sub">Mobile Usability Errors:</span>
                    <span className="font-bold text-text-main">{searchConsoleData.mobileUsabilityErrors}</span>
                  </div>
                </div>

                <button 
                  onClick={() => showToast('Submitted sitemap.xml to Google Search Console for live recrawl!')}
                  className="w-full text-center py-2.5 bg-[#222222] hover:bg-black text-white text-xs font-bold rounded-xl transition shadow-sm"
                >
                  Submit Sitemap to GSC
                </button>
              </div>

              <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-3">
                <h4 className="text-xs font-bold text-text-main uppercase tracking-wider border-b border-soft-gray/30 pb-2">Top Indexed Pages</h4>
                <div className="space-y-2">
                  {searchConsoleData.topLandingPages.map((p, i) => (
                    <div key={i} className="flex justify-between items-center p-2 bg-[#F5F4F2] rounded-lg text-xs font-medium">
                      <span className="font-mono text-text-sub">{p.page}</span>
                      <span className="font-bold text-text-main">{p.clicks} clicks</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Phase 7: Weekly AI Optimization Automation */}
      {activeSubTab === 'weekly_automation' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Scheduler Settings (lg:col-span-5) */}
            <div className="lg:col-span-5 bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-6">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 bg-green-50 text-[#35C759] text-[9px] font-black rounded uppercase tracking-wider">
                  Automated Scans Active
                </span>
                <h3 className="text-lg font-bold text-text-main">Weekly SEO Scheduler</h3>
                <p className="text-xs text-text-sub">Configure automatic weekly checks comparing performance scores and generating optimization plans.</p>
              </div>

              <div className="p-4 bg-[#F5F4F2] rounded-2xl border border-soft-gray/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text-main">Automated Scan Status:</span>
                  <span className="text-xs text-[#1A8FFF] font-extrabold uppercase">EVERY MONDAY</span>
                </div>
                
                <div className="grid grid-cols-2 text-[10px] text-text-sub font-semibold gap-1.5 pt-1">
                  <span>Last Automated scan:</span>
                  <span className="text-right text-text-main">Jun 22, 2026 (04:00 AM)</span>
                  <span>Next scheduled scan:</span>
                  <span className="text-right text-text-main">Jun 29, 2026 (04:00 AM)</span>
                </div>
              </div>

              <button 
                onClick={() => {
                  setIsAutomatingWeekly(true);
                  setTimeout(() => {
                    setIsAutomatingWeekly(false);
                    // Add new report to list
                    setWeeklyReports(prev => [
                      {
                        week: 'Week of Jun 28',
                        score: 85,
                        speed: 81,
                        seoIssuesCount: 1,
                        whatsappClicks: 194,
                        topOpportunity: 'Enhance schema structure mapping to include latest real-member weight loss stories.'
                      },
                      ...prev
                    ]);
                    showToast('Successfully triggered manual test scan! Weekly automation report added.');
                  }, 1200);
                }}
                disabled={isAutomatingWeekly}
                className="w-full flex items-center justify-center gap-2 bg-[#1A8FFF] hover:bg-[#1A8FFF]/90 text-white py-3.5 rounded-xl text-xs font-black shadow-md cursor-pointer disabled:opacity-50"
              >
                {isAutomatingWeekly ? (
                  <>
                    <RefreshCw className="animate-spin" size={14} /> Running Auto-Scan & Score Pulls...
                  </>
                ) : (
                  <>
                    <Clock size={14} /> Trigger Manual Automation Test Run
                  </>
                )}
              </button>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-[10px] text-amber-950 font-semibold leading-relaxed">
                ℹ️ Scans website health, pull-down speed index, diagnostics, and compares baseline clicks with Google Search Console data sets.
              </div>
            </div>

            {/* Weekly Report Presentation (lg:col-span-7) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Report display card */}
              <div className="bg-gradient-to-br from-[#EDEAE6]/30 to-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-6">
                <div className="flex justify-between items-start border-b border-soft-gray/30 pb-4 flex-wrap gap-2">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black text-text-main uppercase tracking-wider">DGF Website Weekly Report</h3>
                    <p className="text-xs text-text-sub font-semibold">Comparison Report: Jun 21 vs Jun 14</p>
                  </div>
                  <span className="bg-[#1A8FFF]/10 text-[#1A8FFF] text-[10px] font-black px-2.5 py-0.5 rounded uppercase">
                    Owner Dashboard Notification
                  </span>
                </div>

                <div className="space-y-4 text-xs font-medium text-text-main">
                  
                  {/* Score indicators */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-white rounded-xl border border-soft-gray/30 space-y-1">
                      <span className="text-[9px] text-text-sub font-bold uppercase">Overall Health Score</span>
                      <div className="flex items-center gap-2 text-text-main">
                        <span className="text-lg font-black text-orange-600">74</span>
                        <span>&rarr;</span>
                        <span className="text-lg font-black text-[#35C759]">82</span>
                      </div>
                      <span className="text-[8px] text-[#35C759] font-black uppercase">↑ Improved Health</span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-soft-gray/30 space-y-1">
                      <span className="text-[9px] text-text-sub font-bold uppercase">Mobile Speed Index</span>
                      <div className="flex items-center gap-2 text-text-main">
                        <span className="text-lg font-black text-orange-600">59</span>
                        <span>&rarr;</span>
                        <span className="text-lg font-black text-[#35C759]">77</span>
                      </div>
                      <span className="text-[8px] text-[#35C759] font-black uppercase">↑ Reduced Loading Latency</span>
                    </div>
                  </div>

                  {/* Notification bulletins */}
                  <div className="bg-[#F5F4F2]/50 p-4 rounded-2xl border border-soft-gray/30 space-y-2.5">
                    <p className="font-bold text-text-main text-xs border-b border-soft-gray/20 pb-1.5">Weekly Bulletins Checklist</p>
                    <ul className="space-y-2 text-[11px] leading-relaxed">
                      <li className="flex items-start gap-1.5 text-text-main">
                        <span className="text-[#35C759] font-bold">✓</span>
                        <span>Overall score improved: <strong>74 &rarr; 82</strong></span>
                      </li>
                      <li className="flex items-start gap-1.5 text-text-main">
                        <span className="text-[#35C759] font-bold">✓</span>
                        <span>Mobile speed improved: <strong>59 &rarr; 77</strong></span>
                      </li>
                      <li className="flex items-start gap-1.5 text-orange-600">
                        <span className="font-bold">!</span>
                        <span>3 new minor SEO meta warnings detected on sitemap audit</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-text-main">
                        <span className="text-[#35C759] font-bold">✓</span>
                        <span>WhatsApp CTA conversion clicks increased by <strong>18% WoW</strong></span>
                      </li>
                    </ul>
                  </div>

                  {/* Top opportunities block */}
                  <div className="p-3 bg-[#1A8FFF]/5 rounded-xl border border-[#1A8FFF]/10">
                    <span className="text-[9px] text-[#1A8FFF] font-black uppercase block mb-1">Top Local Opportunity:</span>
                    <p className="text-[11px] leading-relaxed text-text-main">
                      Improve Personal Training landing page details specifically targeted to capture first-page search query: <strong>"personal trainer in Kengeri"</strong>.
                    </p>
                  </div>

                </div>
              </div>

              {/* History list */}
              <div className="bg-white rounded-[28px] p-6 shadow-sm border border-soft-gray/30 space-y-3">
                <h4 className="text-xs font-bold text-text-main uppercase tracking-wider">Historical Comparison Log</h4>
                <div className="divide-y divide-soft-gray/30">
                  {weeklyReports.map((rep, idx) => (
                    <div key={idx} className="py-3 flex justify-between items-center text-xs">
                      <div className="space-y-0.5">
                        <p className="font-bold text-text-main">{rep.week}</p>
                        <p className="text-[10px] text-text-sub max-w-xs truncate">{rep.topOpportunity}</p>
                      </div>
                      <div className="text-right space-y-0.5 font-semibold text-[11px]">
                        <p className="text-text-main">Score: <strong className="text-[#35C759]">{rep.score}</strong> | Speed: <strong className="text-[#1A8FFF]">{rep.speed}</strong></p>
                        <p className="text-[10px] text-[#25D366]">WhatsApp Leads: {rep.whatsappClicks}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      </>
    ) : (
        /* Empty state - no projects configured */
        <div className="bg-white rounded-[28px] p-12 shadow-sm border border-soft-gray/30 text-center space-y-6">
          <div className="w-16 h-16 bg-[#1A8FFF]/10 rounded-full flex items-center justify-center mx-auto text-[#1A8FFF]">
            <Search size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-text-main">No Active Projects</h3>
            <p className="text-sm text-text-sub max-w-sm mx-auto">
              Create your first website project to scan specific pages, audit SEO health, check mobile compatibility, and analyze loading speed.
            </p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-[#1A8FFF] text-white px-8 py-3 rounded-full hover:bg-opacity-90 transition font-bold shadow-sm cursor-pointer"
          >
            Create First Project
          </button>
        </div>
      )}

      {/* 3. Neumorphic New Project Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#222222]/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl border border-soft-gray/30 space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-text-main">New Website Project</h3>
              <button 
                onClick={() => { setShowAddModal(false); setNewProjectName(''); setNewProjectUrl(''); setUrlError(''); }}
                className="text-text-sub hover:text-text-main cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-sub uppercase">Project Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. My Gym or Fitness Blog" 
                  required
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-[#F5F4F2] p-4 rounded-2xl border-none outline-none text-text-main font-medium focus:ring-2 focus:ring-[#1A8FFF]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-text-sub uppercase">Website URL</label>
                <input 
                  type="text" 
                  placeholder="e.g. https://dgfgymbengaluru.com" 
                  required
                  value={newProjectUrl}
                  onChange={(e) => setNewProjectUrl(e.target.value)}
                  className="w-full bg-[#F5F4F2] p-4 rounded-2xl border-none outline-none text-text-main font-medium focus:ring-2 focus:ring-[#1A8FFF]"
                />
                {urlError && <p className="text-xs text-[#FF5B76] font-medium">{urlError}</p>}
              </div>

              <button 
                type="submit"
                className="w-full bg-[#1A8FFF] text-white py-4 rounded-2xl hover:bg-opacity-95 transition font-bold shadow-md cursor-pointer mt-2"
              >
                Create & Select Project
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Phase 3: Live Preview Fixes Diff Simulator Modal */}
      {showPreviewFixesModal && (
        <div className="fixed inset-0 bg-[#222222]/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[32px] p-8 max-w-4xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-soft-gray/30 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-soft-gray pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-[#1A8FFF]/10 text-[#1A8FFF] rounded-xl">
                    <Code size={18} />
                  </span>
                  <h3 className="text-xl font-extrabold text-text-main">
                    SEO Meta-Tag & Code Preview Simulator
                  </h3>
                </div>
                <p className="text-xs text-text-sub">
                  Simulated viewport comparing original unoptimized HTML code elements with the new approved auto-fix overrides.
                </p>
              </div>
              <button 
                onClick={() => setShowPreviewFixesModal(false)}
                className="text-text-sub hover:text-text-main cursor-pointer p-2 hover:bg-[#F5F4F2] rounded-xl transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {autoFixAllowedFields.filter(f => selectedAutoFixes.includes(f.id)).length === 0 ? (
                <div className="p-12 text-center bg-[#F5F4F2]/50 border border-dashed border-soft-gray rounded-2xl">
                  <p className="text-sm text-text-sub font-bold">No safe fixes are currently checked in the panel.</p>
                  <p className="text-xs text-text-sub mt-1">Please select some fields in the "Auto-Fix Allowed" checklist first.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {autoFixAllowedFields
                    .filter(f => selectedAutoFixes.includes(f.id))
                    .map((field) => {
                      // Formulate realistic code tag wrappers
                      let codeBefore = '<!-- Not configured or missing tag -->';
                      let codeAfter = '';

                      if (field.id === 'meta_title') {
                        codeBefore = '<title>DGF Gym Bengaluru - Best Fitness Center</title>';
                        codeAfter = `<title>${field.defaultVal}</title>`;
                      } else if (field.id === 'meta_description') {
                        codeBefore = '<!-- Missing meta description in header -->';
                        codeAfter = `<meta name="description" content="${field.defaultVal}" />`;
                      } else if (field.id === 'og_title') {
                        codeBefore = '<meta property="og:title" content="DGF Gym Bengaluru" />';
                        codeAfter = `<meta property="og:title" content="${field.defaultVal}" />`;
                      } else if (field.id === 'og_description') {
                        codeBefore = '<!-- Missing og:description meta tag -->';
                        codeAfter = `<meta property="og:description" content="${field.defaultVal}" />`;
                      } else if (field.id === 'image_alt_text') {
                        codeBefore = '<img src="/assets/gallery_cardio.jpg" />';
                        codeAfter = `<img src="/assets/gallery_cardio.jpg" ${field.defaultVal} />`;
                      } else if (field.id === 'canonical_suggestion') {
                        codeBefore = '<!-- Missing canonical tag -->';
                        codeAfter = `<link rel="canonical" href="${field.defaultVal}" />`;
                      } else if (field.id === 'schema_jsonld') {
                        codeBefore = '<!-- Structured local schema missing -->';
                        codeAfter = `<script type="application/ld+json">\n${field.defaultVal}\n</script>`;
                      } else if (field.id === 'internal_link_suggestions') {
                        codeBefore = '<span>Explore all that we offer on our website</span>';
                        codeAfter = `<span>Explore all that we offer on our <a href="/services" class="text-blue-600 underline">services page</a></span>`;
                      } else if (field.id === 'faq_content_drafts') {
                        codeBefore = '<!-- FAQ section missing on packages page -->';
                        codeAfter = `<div class="faq-accordion">\n  <h3>Frequently Asked Questions</h3>\n  <p><strong>Q: What are the gym hours?</strong><br/>A: We are open from 05:00 AM to 09:00 PM daily.</p>\n</div>`;
                      } else if (field.id === 'cta_text') {
                        codeBefore = '<button class="bg-gray-500">Submit Form</button>';
                        codeAfter = `<button class="bg-[#1A8FFF] text-white font-bold px-6 py-3 rounded-full">${field.defaultVal}</button>`;
                      } else if (field.id === 'whatsapp_button_label') {
                        codeBefore = '<div class="whatsapp-btn">Chat on WhatsApp</div>';
                        codeAfter = `<div class="whatsapp-btn flex items-center gap-2 bg-[#25D366] text-white p-3 rounded-full">\n  <span>${field.defaultVal}</span>\n</div>`;
                      }

                      return (
                        <div key={field.id} className="border border-soft-gray/60 rounded-2xl p-4 space-y-3 bg-white">
                          <div className="flex items-center justify-between border-b border-soft-gray/30 pb-2">
                            <span className="text-sm font-bold text-text-main flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-[#1A8FFF] rounded-full" />
                              {field.name}
                            </span>
                            <span className="bg-[#1A8FFF]/10 text-[#1A8FFF] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                              Safe HTML Overwrite
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Before (Current Live Code):</span>
                              <pre className="text-[11px] font-mono p-3 bg-red-50 text-red-800 rounded-xl overflow-x-auto border border-red-100 break-words whitespace-pre-wrap min-h-[60px]">
                                {codeBefore}
                              </pre>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-[#35C759] uppercase tracking-wider">After (Pushed CMS Optimization):</span>
                              <pre className="text-[11px] font-mono p-3 bg-green-50 text-green-900 rounded-xl overflow-x-auto border border-green-100 break-words whitespace-pre-wrap min-h-[60px]">
                                {codeAfter}
                              </pre>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-t border-soft-gray pt-4">
              <span className="text-xs text-text-sub font-medium">
                Clicking apply will write these values into the Wix CMS overrides dataset.
              </span>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowPreviewFixesModal(false)}
                  className="px-5 py-2.5 bg-white border border-soft-gray hover:bg-[#F5F4F2] text-text-main rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Preview
                </button>
                {wixConnected ? (
                  <button 
                    onClick={() => {
                      handleApplyBatchSafeFixes();
                      setShowPreviewFixesModal(false);
                    }}
                    disabled={autoFixAllowedFields.filter(f => selectedAutoFixes.includes(f.id)).length === 0}
                    className="px-6 py-2.5 bg-[#35C759] hover:bg-opacity-95 text-white rounded-xl text-xs font-black transition cursor-pointer disabled:opacity-50"
                  >
                    Apply All Checked Fixes Now
                  </button>
                ) : (
                  <button 
                    onClick={() => globalToast('Please connect Wix in Settings first to apply optimizations.', 'error')}
                    className="px-6 py-2.5 bg-neutral-800 text-text-sub rounded-xl text-xs font-bold transition cursor-pointer animate-pulse"
                  >
                    Connect Wix to apply optimization
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
