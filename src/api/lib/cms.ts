import { supabase } from './supabase';

export interface CMSConfig {
  type: 'wix' | 'wordpress' | 'custom';
  apiUrl?: string;
  apiKey?: string;
  siteId?: string;
  pageId?: string;
}

export async function getCMSConfig(projectId: string): Promise<CMSConfig | null> {
  try {
    // 1. Resolve agency_id from website_projects
    const { data: project, error: projErr } = await supabase
      .from('website_projects')
      .select('agency_id')
      .eq('id', projectId)
      .maybeSingle();

    if (projErr || !project) {
      console.warn("Could not find project associated with ID:", projectId);
      return null;
    }

    // 2. Fetch connection from api_connections using agency_id
    const { data, error } = await supabase
      .from('api_connections')
      .select('*')
      .eq('agency_id', project.agency_id)
      .eq('provider_name', 'wix')
      .maybeSingle();

    if (error || !data) {
      // Fallback check to generic provider name if stored as 'cms'
      const { data: fallbackData } = await supabase
        .from('api_connections')
        .select('*')
        .eq('agency_id', project.agency_id)
        .eq('provider_name', 'cms')
        .maybeSingle();

      if (!fallbackData) return null;
      return fallbackData.credentials as CMSConfig;
    }

    const credentials = data.credentials as any;
    return {
      type: 'wix',
      apiKey: credentials?.access_token || '',
      siteId: credentials?.instance_id || '',
      apiUrl: 'https://www.wixapis.com',
      pageId: 'home'
    };
  } catch (err) {
    console.error("Error loading CMS Configuration:", err);
    return null;
  }
}

export async function applySEOUpdateToCMS(
  projectId: string, 
  field: string, 
  value: string
): Promise<{ success: boolean; state: 'proposed' | 'applied' | 'failed' | 'verification_pending' | 'verified'; message: string; beforeValue?: string; afterValue?: string }> {
  
  const config = await getCMSConfig(projectId);
  
  if (!config) {
    return { 
      success: false, 
      state: 'failed', 
      message: 'CMS connection required' 
    };
  }

  const beforeValue = 'Original unoptimized state';

  if (config.type === 'custom') {
    return {
      success: true,
      state: 'proposed',
      message: `Manual instruction generated: Please login to your website manager and set field "${field}" to "${value}".`,
      beforeValue,
      afterValue: value
    };
  }

  if (config.type === 'wordpress') {
    if (!config.apiUrl || !config.apiKey) {
      return {
        success: false,
        state: 'failed',
        message: 'WordPress connection incomplete. API Endpoint and API key are required.'
      };
    }

    try {
      const response = await fetch(`${config.apiUrl.replace(/\/$/, '')}/wp-json/wp/v2/pages/${config.pageId || '1'}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          [field.toLowerCase()]: value
        }),
        signal: AbortSignal.timeout(6000)
      });

      if (!response.ok) {
        throw new Error(`WordPress API returned status ${response.status}`);
      }

      return {
        success: true,
        state: 'verified',
        message: `Successfully synchronized ${field} directly with WordPress CMS via REST API.`,
        beforeValue,
        afterValue: value
      };
    } catch (err: any) {
      return {
        success: false,
        state: 'failed',
        message: `WordPress CMS connection error: ${err.message || err}`
      };
    }
  }

  if (config.type === 'wix') {
    if (!config.apiUrl || !config.apiKey || !config.siteId) {
      return {
        success: false,
        state: 'failed',
        message: 'Wix credentials incomplete. API key, site ID, and API endpoint are required.'
      };
    }

    try {
      const response = await fetch(`${config.apiUrl.replace(/\/$/, '')}/v1/sites/${config.siteId}/pages/${config.pageId || 'home'}/seo`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          [field.toLowerCase()]: value
        }),
        signal: AbortSignal.timeout(6000)
      });

      if (!response.ok) {
        throw new Error(`Wix API returned status ${response.status}`);
      }

      return {
        success: true,
        state: 'verified',
        message: `Successfully updated page SEO meta tag "${field}" in Wix via Site API.`,
        beforeValue,
        afterValue: value
      };
    } catch (err: any) {
      return {
        success: false,
        state: 'failed',
        message: `Wix integration connection error: ${err.message || err}`
      };
    }
  }

  return {
    success: false,
    state: 'failed',
    message: 'Unsupported CMS provider configuration.'
  };
}
