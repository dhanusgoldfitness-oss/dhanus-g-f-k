import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';
import { applySEOUpdateToCMS } from '../lib/cms';

export async function applyFixHandler(req: Request, res: Response) {
  const { projectId, issueId, fixType, autoFix, fields } = req.body;

  if (!projectId || (!issueId && !fields)) {
    return res.status(400).json({ success: false, error: 'Project ID and either Issue ID or Fields are required' });
  }

  try {
    let details = '';
    let success = false;
    let finalState: 'proposed' | 'applied' | 'failed' | 'verification_pending' | 'verified' = 'failed';

    if (issueId) {
      // 1. Fetch the issue details
      const { data: issue, error: issueError } = await supabase
        .from('website_issues')
        .select('*')
        .eq('id', issueId)
        .single();

      if (issueError || !issue) {
        return res.status(404).json({ success: false, error: 'Issue not found' });
      }

      details = `Applying fix for: "${issue.message}".`;
      
      // Update state to applying
      await supabase
        .from('website_issues')
        .update({ status: 'applying' })
        .eq('id', issueId);

      // Try to apply to CMS
      const cmsResult = await applySEOUpdateToCMS(projectId, fixType || issue.category, issue.fix_suggestion || 'Optimized');
      success = cmsResult.success;
      finalState = cmsResult.state;
      details += ` Result: ${cmsResult.message}`;

      if (success && (finalState === 'verified' || finalState === 'applied')) {
        // Update Database Status as fixed
        await supabase
          .from('website_issues')
          .update({ 
            status: 'fixed', 
            completed_at: new Date().toISOString(),
            details: (issue.details || '') + `\n[Fix History] ${details}`
          })
          .eq('id', issueId);
      } else {
        // Update Database Status to failed or proposed (manual instructions)
        await supabase
          .from('website_issues')
          .update({ 
            status: finalState === 'proposed' ? 'proposed' : 'failed',
            details: (issue.details || '') + `\n[Fix Failed] ${details}`
          })
          .eq('id', issueId);
      }
      
    } else if (fields) {
      // Batch fix for multiple fields
      details = `Applying batch fixes for: ${Object.keys(fields).join(', ')}.`;
      let batchSuccessCount = 0;
      let batchTotalCount = 0;

      for (const [field, value] of Object.entries(fields)) {
        batchTotalCount++;
        const cmsResult = await applySEOUpdateToCMS(projectId, field, value as string);
        if (cmsResult.success) {
          batchSuccessCount++;
        }
      }

      success = batchSuccessCount === batchTotalCount;
      finalState = success ? 'verified' : 'failed';
      details += ` Successful updates: ${batchSuccessCount}/${batchTotalCount}.`;
    }

    if (!success && finalState === 'failed') {
      return res.status(400).json({
        success: false,
        error: details || 'CMS connection required'
      });
    }

    // 2. Log the change
    await supabase.from('website_change_logs').insert({
      project_id: projectId,
      action: 'SEO Optimization Attempted',
      details: `${details} State: ${finalState.toUpperCase()}.`
    });

    return res.json({ 
      success: true, 
      message: success ? 'Optimization applied successfully' : 'Manual instruction proposal generated',
      details: {
        projectId,
        issueId,
        state: finalState,
        log: details
      }
    });

  } catch (error: any) {
    console.error('[ApplyFix] Error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Failed to apply optimization' });
  }
}
