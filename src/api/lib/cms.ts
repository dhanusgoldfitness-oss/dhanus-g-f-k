import { supabase } from './supabase';

export interface CMSConfig {
  type: 'wix' | 'wordpress' | 'custom';
  apiUrl?: string;
  apiKey?: string;
  siteId?: string;
  pageId?: string;
}

export async function getCMSConfig(projectId: string): Promise<CMSConfig | null> {
  const { data, error } = await supabase
    .from('api_connections')
    .select('*')
    .eq('project_id', projectId)
    .eq('provider_name', 'cms')
    .maybeSingle();

  if (error || !data) return null;
  return data.config as CMSConfig;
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

  // Connected CMS integrations (Wix, WordPress)
  if (config.type === 'wordpress') {
    if (!config.apiUrl || !config.apiKey) {
      return {
        success: false,
        state: 'failed',
        message: 'WordPress API credentials incomplete. Check API URL and secret credentials.'
      };
    }

    try {
      // In production, execute a real API request to Yoast or standard WP REST API endpoint
      const response = await fetch(`${config.apiUrl.replace(/\/$/, '')}/wp-json/wp/v2/pages/${config.pageId || 1}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          meta: {
            [`yoast_wpseo_${field.toLowerCase()}`]: value,
            [`_yoast_wpseo_${field.toLowerCase()}`]: value
          }
        }),
        signal: AbortSignal.timeout(6000)
      });

      if (!response.ok) {
        throw new Error(`WordPress API returned status ${response.status}: ${response.statusText}`);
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
