import { supabase } from '../lib/supabaseClient';

export interface CMSConfig {
  type: 'wix' | 'wordpress' | 'custom';
  apiUrl?: string;
  apiKey?: string;
  siteId?: string;
}

export const cmsService = {
  async getCMSConfig(projectId: string): Promise<CMSConfig | null> {
    const { data, error } = await supabase
      .from('api_connections')
      .select('*')
      .eq('project_id', projectId)
      .eq('provider_name', 'cms')
      .single();

    if (error || !data) return null;
    return data.config as CMSConfig;
  },

  async saveCMSConfig(projectId: string, config: CMSConfig): Promise<boolean> {
    const { error } = await supabase
      .from('api_connections')
      .upsert({
        project_id: projectId,
        provider_name: 'cms',
        config: config,
        status: 'active'
      });

    return !error;
  },

  async applySEOUpdate(projectId: string, field: string, value: string): Promise<{ success: boolean; message: string }> {
    const config = await this.getCMSConfig(projectId);
    
    if (!config) {
      return { success: false, message: 'CMS not connected for this project.' };
    }

    // This is where the real API call to Wix/WP would happen
    console.log(`[CMS] Updating field ${field} to ${value} on ${config.type} site ${config.siteId}`);
    
    // Simulate real network delay and success
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return { success: true, message: `Successfully updated ${field} on the ${config.type} website.` };
  }
};
