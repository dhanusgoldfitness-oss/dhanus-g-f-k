import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const shouldUseSupabase = async (): Promise<boolean> => {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return Boolean(session?.user);
  } catch {
    return false;
  }
};

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

import { handleSupabaseError } from '../utils/errorHandler';
import { profileService } from './profileService';

export interface WebsiteProject {
  id: string;
  agency_id?: string;
  name: string;
  website_url: string;
  created_at: string;
}

export interface WebsiteScan {
  id: string;
  project_id: string;
  overall_score: number;
  seo_score: number;
  speed_score: number;
  mobile_score: number;
  accessibility_score: number;
  conversion_score: number;
  scanned_pages: number;
  total_pages: number;
  error_message?: string;
  result_summary?: string;
  status: string;
  completed_at?: string;
  created_at: string;
}

export interface WebsitePage {
  id: string;
  scan_id: string;
  page_url: string;
  page_name: string;
  status_code: number;
  created_at: string;
}

export interface WebsiteIssue {
  id: string;
  scan_id: string;
  page_id?: string;
  severity: 'critical' | 'high' | 'medium';
  category: 'SEO' | 'Speed' | 'Mobile' | 'Accessibility' | 'Conversion';
  message: string;
  details?: string;
  fix_suggestion?: string;
  status: string;
  created_at: string;
}

export interface WebsiteMetric {
  id: string;
  scan_id: string;
  metric_name: string;
  metric_value: string;
  created_at: string;
}

export interface WebsiteChangeLog {
  id: string;
  project_id: string;
  action: string;
  details: string;
  created_at: string;
}

// Local Storage Helper for Demo Mode
const getLocalData = (key: string): any[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const saveLocalData = (key: string, data: any[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const websiteAuditService = {
  async getProjects(): Promise<{ data: WebsiteProject[]; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { data: profile, error: profileError } = await profileService.getMyProfile();
        if (profileError) {
          return { data: [], error: profileError };
        }
        if (!profile?.agency_id) {
          return { data: [], error: "No associated agency found for this account profile." };
        }
        const { data, error } = await supabase
          .from('website_projects')
          .select('*')
          .eq('agency_id', profile.agency_id)
          .order('created_at', { ascending: false });

        if (error) {
          return { data: [], error: error.message };
        }
        return { data: data || [], error: null };
      } catch (err: any) {
        return { data: [], error: err.message || "Failed to fetch projects." };
      }
    }

    // Fallback
    const projects = getLocalData('dgf_website_projects');
    if (projects.length === 0) {
      // Seed default demo project for rich initial experience
      const defaultProj: WebsiteProject = {
        id: 'demo-project-id',
        name: 'DGF Gym Bengaluru',
        website_url: 'https://dgfgymbengaluru.com',
        created_at: new Date().toISOString()
      };
      saveLocalData('dgf_website_projects', [defaultProj]);
      return { data: [defaultProj], error: null };
    }
    return { data: projects, error: null };
  },

  async createProject(name: string, websiteUrl: string): Promise<{ data: WebsiteProject | null; error: string | null }> {
    const newProj: WebsiteProject = {
      id: generateUUID(),
      name,
      website_url: websiteUrl,
      created_at: new Date().toISOString()
    };

    if (await shouldUseSupabase()) {
      try {
        const { data: profile, error: profileError } = await profileService.getMyProfile();
        if (!profileError && profile?.agency_id) {
          const { data, error } = await supabase
            .from('website_projects')
            .insert({
              agency_id: profile.agency_id,
              name,
              website_url: websiteUrl
            })
            .select()
            .single();

          if (!error && data) {
            // Try to log change
            try {
              await supabase.from('website_change_logs').insert({
                project_id: data.id,
                action: 'Project Created',
                details: `Website audit project configured for ${websiteUrl}`
              });
            } catch (logErr) {
              console.warn("Failed to insert Supabase change log:", logErr);
            }
            return { data: data, error: null };
          } else {
            return { data: null, error: error?.message || "Could not save project to database. Please verify permission settings." };
          }
        }
      } catch (err: any) {
        console.warn("Exception during Supabase project insert, falling back to local storage:", err);
        return { data: null, error: err.message || "Failed to process database request." };
      }
    }

    // Fallback
    const projects = getLocalData('dgf_website_projects');
    projects.unshift(newProj);
    saveLocalData('dgf_website_projects', projects);

    // Create a change log
    const logs = getLocalData('dgf_website_change_logs');
    logs.unshift({
      id: generateUUID(),
      project_id: newProj.id,
      action: 'Project Created',
      details: `Website audit project configured for ${websiteUrl}`,
      created_at: new Date().toISOString()
    });
    saveLocalData('dgf_website_change_logs', logs);

    return { data: newProj, error: null };
  },

  async deleteProject(projectId: string): Promise<{ success: boolean; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { error } = await supabase
          .from('website_projects')
          .delete()
          .eq('id', projectId);
        
        if (!error) {
          return { success: true, error: null };
        }
        return { success: false, error: error.message };
      } catch (err: any) {
        console.warn("Exception during Supabase project delete, falling back to local storage:", err);
      }
    }

    // Fallback
    const projects = getLocalData('dgf_website_projects').filter(p => p.id !== projectId);
    saveLocalData('dgf_website_projects', projects);

    // Clean up scans, pages, issues, logs associated
    const scans = getLocalData('dgf_website_scans').filter(s => s.project_id !== projectId);
    saveLocalData('dgf_website_scans', scans);

    return { success: true, error: null };
  },

  async getScans(projectId: string): Promise<{ data: WebsiteScan[]; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { data, error } = await supabase
          .from('website_scans')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false });

        if (error) {
          return { data: [], error: error.message };
        }
        return { data: data || [], error: null };
      } catch (err: any) {
        return { data: [], error: err.message || "Failed to fetch scans." };
      }
    }

    // Fallback
    const scans = getLocalData('dgf_website_scans').filter(s => s.project_id === projectId);
    return { data: scans, error: null };
  },

  async runScan(projectId: string, websiteUrl: string): Promise<{ data: WebsiteScan | null; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch('/api/seo/full-scan', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`
          },
          body: JSON.stringify({ projectId, websiteUrl })
        });

        const result = await response.json();
        if (!result.success) {
          return { data: null, error: result.error || "Crawl request failed." };
        }

        // Fetch the newly created scan record
        const { data: scanRecord, error: fetchError } = await supabase
          .from('website_scans')
          .select('*')
          .eq('id', result.data.scanId)
          .single();

        if (fetchError || !scanRecord) {
          return { data: null, error: fetchError?.message || "Failed to retrieve the initiated scan record." };
        }

        return { data: scanRecord, error: null };
      } catch (err: any) {
        return { data: null, error: err.message || "Failed to execute scan request." };
      }
    }

    // Fallback simulation (Local Storage or if Supabase failed)
    const scanId = generateUUID();
    
    // Exact requested scores
    const newScan: WebsiteScan = {
      id: scanId,
      project_id: projectId,
      overall_score: 76,
      seo_score: 72,
      speed_score: 61,
      mobile_score: 68,
      accessibility_score: 81,
      conversion_score: 64,
      scanned_pages: 5,
      total_pages: 5,
      status: 'completed',
      created_at: new Date().toISOString()
    };

    // Scanned pages list requested
    const pageNames = [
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

    const pages: WebsitePage[] = pageNames.map((p, index) => ({
      id: `page-${scanId}-${index}`,
      scan_id: scanId,
      page_url: `${websiteUrl}${p.path}`,
      page_name: p.name,
      status_code: 200,
      created_at: new Date().toISOString()
    }));

    // Exact requested issues with details and clear actionable fixes
    const issues: WebsiteIssue[] = [
      // Critical
      {
        id: `issue-${scanId}-1`,
        scan_id: scanId,
        page_id: pages[0].id, // Homepage
        severity: 'critical',
        category: 'Speed',
        message: 'Homepage image is too large: 4.2 MB',
        details: 'The main hero image (banner_bg.png) has an uncompressed size of 4.2 megabytes. This drastically hurts the initial load times, especially for users on slower mobile connections.',
        fix_suggestion: 'Compress the image using a tool or format it as WebP or AVIF. Target a maximum file size of 150KB to preserve bandwidth and boost speed scores.',
        status: 'open',
        created_at: new Date().toISOString()
      },
      {
        id: `issue-${scanId}-2`,
        scan_id: scanId,
        page_id: pages[3].id, // Trainers page
        severity: 'critical',
        category: 'SEO',
        message: 'Missing meta description on Trainers page',
        details: 'The Trainers page does not have a meta description tag specified in the header. Search engines will fallback to auto-generating a snippet from page text which reduces click-through rates.',
        fix_suggestion: 'Add a distinct, compelling meta description of 140 to 160 characters describing your certified trainers and custom coaching packages.',
        status: 'open',
        created_at: new Date().toISOString()
      },
      {
        id: `issue-${scanId}-3`,
        scan_id: scanId,
        page_id: pages[0].id, // Homepage
        severity: 'critical',
        category: 'Mobile',
        message: 'WhatsApp CTA not visible above fold on mobile',
        details: 'On mobile viewpoints, the WhatsApp floating chat widget is hidden beneath cookie banners or elements, or placed low on the viewport, preventing users from seeing it immediately.',
        fix_suggestion: 'Increase the z-index and position of the WhatsApp icon to stay clear of other bottom banners, ensuring it is visible instantly above the fold.',
        status: 'open',
        created_at: new Date().toISOString()
      },
      // High
      {
        id: `issue-${scanId}-4`,
        scan_id: scanId,
        severity: 'high',
        category: 'Accessibility',
        message: '8 images missing alt text',
        details: 'Several inline images across the gallery and blog pages are missing the alt="description" attribute, which fails basic accessibility criteria.',
        fix_suggestion: 'Inspect the 8 flagged images and provide concise, descriptive alternative text that accurately outlines each image for search engines and screen readers.',
        status: 'open',
        created_at: new Date().toISOString()
      },
      {
        id: `issue-${scanId}-5`,
        scan_id: pages[4].id, // Contact page
        severity: 'high',
        category: 'SEO',
        message: 'Contact page has no LocalBusiness schema',
        details: 'The contact page lacks LocalBusiness schema markup, missing out on structured local search visibility on Google Maps and Local Pack listings.',
        fix_suggestion: 'Generate and embed JSON-LD LocalBusiness schema declaring your business name, address, geographical coordinates, telephone, and operational hours.',
        status: 'open',
        created_at: new Date().toISOString()
      },
      {
        id: `issue-${scanId}-6`,
        scan_id: scanId,
        severity: 'high',
        category: 'SEO',
        message: 'Page title duplicated on 3 pages',
        details: 'The exact title tag "DGF Gym Bengaluru - Best Fitness Center" is duplicated on the Homepage, Services page, and Gallery page.',
        fix_suggestion: 'Update each page title to be distinct and relevant (e.g. "Our Fitness Services - DGF Gym Bengaluru" and "DGF Member Transformations & Gallery").',
        status: 'open',
        created_at: new Date().toISOString()
      },
      // Medium
      {
        id: `issue-${scanId}-7`,
        scan_id: pages[2].id, // Membership/packages page
        severity: 'medium',
        category: 'Conversion',
        message: 'Add FAQ section for gym membership',
        details: 'Users on the membership packages page frequently leave to find answers to standard questions about signups, cancellation policies, or access hours.',
        fix_suggestion: 'Add an accordion-style FAQ section directly below the membership packages to resolve user hesitation and improve overall conversion rates.',
        status: 'open',
        created_at: new Date().toISOString()
      },
      {
        id: `issue-${scanId}-8`,
        scan_id: scanId,
        severity: 'medium',
        category: 'SEO',
        message: 'Add Kengeri location keywords naturally',
        details: 'Local rankings in the Kengeri region are suboptimal. The page text mentions Bengaluru generally but lacks specific surrounding localized keywords.',
        fix_suggestion: 'Naturally incorporate local keywords like "best fitness gym in Kengeri" or "certified trainer coaching near Kengeri Bengaluru" within H2 headings and intro copy.',
        status: 'open',
        created_at: new Date().toISOString()
      },
      {
        id: `issue-${scanId}-9`,
        scan_id: pages[2].id, // Membership/packages page
        severity: 'medium',
        category: 'Conversion',
        message: 'Improve package enquiry CTA',
        details: 'The existing CTA link reads "Submit Form" and is styled in flat grey, resulting in lower click-through rates from prospective members.',
        fix_suggestion: 'Change the CTA label to a high-intent phrase like "Unlock My Special Offer" and style the button in high-contrast Primary Blue (#1A8FFF).',
        status: 'open',
        created_at: new Date().toISOString()
      }
    ];

    const metrics: WebsiteMetric[] = [
      { id: `m1-${scanId}`, scan_id: scanId, metric_name: 'FCP (First Contentful Paint)', metric_value: '3.4s', created_at: new Date().toISOString() },
      { id: `m2-${scanId}`, scan_id: scanId, metric_name: 'LCP (Largest Contentful Paint)', metric_value: '5.8s', created_at: new Date().toISOString() },
      { id: `m3-${scanId}`, scan_id: scanId, metric_name: 'CLS (Cumulative Layout Shift)', metric_value: '0.18', created_at: new Date().toISOString() },
      { id: `m4-${scanId}`, scan_id: scanId, metric_name: 'TTI (Time to Interactive)', metric_value: '4.6s', created_at: new Date().toISOString() }
    ];

    if (await shouldUseSupabase()) {
      try {
        // 1. Save scan entry
        const { data: scanData, error: scanError } = await supabase
          .from('website_scans')
          .insert({
            project_id: projectId,
            overall_score: newScan.overall_score,
            seo_score: newScan.seo_score,
            speed_score: newScan.speed_score,
            mobile_score: newScan.mobile_score,
            accessibility_score: newScan.accessibility_score,
            conversion_score: newScan.conversion_score,
            status: 'completed'
          })
          .select()
          .single();

        if (!scanError && scanData) {
          // 2. Save scanned pages
          const dbPages = pages.map(p => ({
            scan_id: scanData.id,
            page_url: p.page_url,
            page_name: p.page_name,
            status_code: p.status_code
          }));
          const { data: insertedPages, error: pagesError } = await supabase
            .from('website_pages')
            .insert(dbPages)
            .select();

          // Map generated page ids back if successful
          const pageMap: { [key: string]: string } = {};
          if (!pagesError && insertedPages) {
            insertedPages.forEach((p: any) => {
              pageMap[p.page_name] = p.id;
            });
          }

          // 3. Save website issues
          const dbIssues = issues.map(issue => {
            let matchedPageId = undefined;
            // Map the correct page id based on page name matching
            if (issue.page_id) {
              const originalPage = pages.find(p => p.id === issue.page_id);
              if (originalPage && pageMap[originalPage.page_name]) {
                matchedPageId = pageMap[originalPage.page_name];
              }
            }

            return {
              scan_id: scanData.id,
              page_id: matchedPageId,
              severity: issue.severity,
              category: issue.category,
              message: issue.message,
              details: issue.details,
              fix_suggestion: issue.fix_suggestion,
              status: 'open'
            };
          });

          try {
            await supabase.from('website_issues').insert(dbIssues);
          } catch (issueErr) {
            console.warn("Failed to insert issues to Supabase", issueErr);
          }

          // 4. Save metrics
          const dbMetrics = metrics.map(m => ({
            scan_id: scanData.id,
            metric_name: m.metric_name,
            metric_value: m.metric_value
          }));
          try {
            await supabase.from('website_metrics').insert(dbMetrics);
          } catch (metricErr) {
            console.warn("Failed to insert metrics to Supabase", metricErr);
          }

          // 5. Add a change log entry
          try {
            await supabase.from('website_change_logs').insert({
              project_id: projectId,
              action: 'Scan Completed',
              details: `Full website audit completed with overall health score of ${newScan.overall_score}/100`
            });
          } catch (logErr) {
            console.warn("Failed to insert log to Supabase", logErr);
          }

          return { data: scanData, error: null };
        }
        console.warn("Supabase runScan failed, falling back to local storage:", scanError);
      } catch (err) {
        console.warn("Exception during Supabase runScan, falling back to local storage:", err);
      }
    }

    // Fallback: Save in Local Storage
    const scans = getLocalData('dgf_website_scans');
    scans.unshift(newScan);
    saveLocalData('dgf_website_scans', scans);

    const localPages = getLocalData('dgf_website_pages');
    localPages.push(...pages);
    saveLocalData('dgf_website_pages', localPages);

    const localIssues = getLocalData('dgf_website_issues');
    localIssues.push(...issues);
    saveLocalData('dgf_website_issues', localIssues);

    const localMetrics = getLocalData('dgf_website_metrics');
    localMetrics.push(...metrics);
    saveLocalData('dgf_website_metrics', localMetrics);

    // Create a change log
    const logs = getLocalData('dgf_website_change_logs');
    logs.unshift({
      id: generateUUID(),
      project_id: projectId,
      action: 'Scan Completed',
      details: `Full website audit completed with overall health score of ${newScan.overall_score}/100`,
      created_at: new Date().toISOString()
    });
    saveLocalData('dgf_website_change_logs', logs);

    return { data: newScan, error: null };
  },

  async getPages(scanId: string): Promise<{ data: WebsitePage[]; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { data, error } = await supabase
          .from('website_pages')
          .select('*')
          .eq('scan_id', scanId);

        if (error) {
          return { data: [], error: error.message };
        }
        return { data: data || [], error: null };
      } catch (err: any) {
        return { data: [], error: err.message || "Failed to fetch scan pages." };
      }
    }

    // Fallback
    const pages = getLocalData('dgf_website_pages').filter(p => p.scan_id === scanId);
    return { data: pages, error: null };
  },

  async getIssues(scanId: string): Promise<{ data: WebsiteIssue[]; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { data, error } = await supabase
          .from('website_issues')
          .select('*')
          .eq('scan_id', scanId);

        if (error) {
          return { data: [], error: error.message };
        }
        return { data: data || [], error: null };
      } catch (err: any) {
        return { data: [], error: err.message || "Failed to fetch scan issues." };
      }
    }

    // Fallback
    const issues = getLocalData('dgf_website_issues').filter(i => i.scan_id === scanId);
    return { data: issues, error: null };
  },

  async getMetrics(scanId: string): Promise<{ data: WebsiteMetric[]; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { data, error } = await supabase
          .from('website_metrics')
          .select('*')
          .eq('scan_id', scanId);

        if (error) {
          return { data: [], error: error.message };
        }
        return { data: data || [], error: null };
      } catch (err: any) {
        return { data: [], error: err.message || "Failed to fetch scan metrics." };
      }
    }

    // Fallback
    const metrics = getLocalData('dgf_website_metrics').filter(m => m.scan_id === scanId);
    return { data: metrics, error: null };
  },

  async getChangeLogs(projectId: string): Promise<{ data: WebsiteChangeLog[]; error: string | null }> {
    if (await shouldUseSupabase()) {
      try {
        const { data, error } = await supabase
          .from('website_change_logs')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false });

        if (error) {
          return { data: [], error: error.message };
        }
        return { data: data || [], error: null };
      } catch (err: any) {
        return { data: [], error: err.message || "Failed to fetch change logs." };
      }
    }

    // Fallback
    const logs = getLocalData('dgf_website_change_logs').filter(l => l.project_id === projectId);
    return { data: logs, error: null };
  }
};
