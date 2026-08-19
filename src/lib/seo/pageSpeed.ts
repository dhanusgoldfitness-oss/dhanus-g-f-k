
export async function analyzePageSpeed(url: string, strategy: 'mobile' | 'desktop' = 'mobile') {
  const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY;
  if (!apiKey) {
    console.warn("GOOGLE_PAGESPEED_API_KEY is missing, returning simulated data.");
    return {
      performanceScore: 85,
      mobileScore: 78,
      desktopScore: 92,
      opportunities: ["Optimize images (Simulated)", "Reduce unused JS (Simulated)"],
      diagnostics: {
        fcp: '1.2s',
        lcp: '2.5s',
        cls: '0.1',
      }
    };
  }

  try {
    const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=${strategy}&key=${apiKey}`;
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message || 'PageSpeed API Error');
    }

    const lighthouseResult = data.lighthouseResult;
    const performanceScore = Math.round((lighthouseResult.categories.performance.score || 0) * 100);
    
    // Extracting a few key opportunities
    const audits = lighthouseResult.audits;
    const opportunities = Object.values(audits)
      .filter((audit: any) => audit.details?.type === 'opportunity' && (audit.score || 0) < 0.9)
      .map((audit: any) => audit.title)
      .slice(0, 5);

    return {
      performanceScore,
      mobileScore: strategy === 'mobile' ? performanceScore : null,
      desktopScore: strategy === 'desktop' ? performanceScore : null,
      opportunities,
      diagnostics: {
        fcp: audits['first-contentful-paint']?.displayValue || 'N/A',
        lcp: audits['largest-contentful-paint']?.displayValue || 'N/A',
        cls: audits['cumulative-layout-shift']?.displayValue || 'N/A',
        tti: audits['interactive']?.displayValue || 'N/A',
      }
    };
  } catch (error: any) {
    console.error('PageSpeed API call failed:', error);
    throw error;
  }
}
