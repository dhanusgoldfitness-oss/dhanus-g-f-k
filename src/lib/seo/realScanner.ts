import { parse } from 'node-html-parser';
import dns from 'dns';
import { promisify } from 'util';

const lookupPromise = promisify(dns.lookup);

export interface ScanResult {
  title: string;
  description: string;
  h1Count: number;
  h2Count: number;
  h3Count: number;
  wordCount: number;
  hasSchemaMarkup: boolean;
  imagesWithoutAlt: number;
  totalImages: number;
  linksCount: number;
  internalLinks: string[];
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  viewport?: string;
}

function isIpPrivate(ip: string): boolean {
  if (ip.startsWith('127.') || ip === '::1') return true;
  if (ip.startsWith('10.')) return true;
  if (ip.startsWith('192.168.')) return true;
  if (ip.startsWith('169.254.')) return true;
  
  if (ip.startsWith('172.')) {
    const parts = ip.split('.');
    if (parts.length >= 2) {
      const secondOctet = parseInt(parts[1], 10);
      if (secondOctet >= 16 && secondOctet <= 31) return true;
    }
  }
  
  if (ip.startsWith('fc') || ip.startsWith('fd')) return true;
  if (ip.startsWith('fe8') || ip.startsWith('fe9') || ip.startsWith('fea') || ip.startsWith('feb')) return true;
  return false;
}

export async function isUrlSafe(targetUrl: string): Promise<boolean> {
  try {
    const parsed = new URL(targetUrl);
    
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();
    
    if (hostname === 'localhost' || hostname === 'localhost.localdomain') {
      return false;
    }

    const { address } = await lookupPromise(hostname);
    if (isIpPrivate(address)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function scanPage(url: string): Promise<ScanResult> {
  // SSRF Protection Gate
  const safe = await isUrlSafe(url);
  if (!safe) {
    throw new Error(`Access to unsafe URL is blocked: ${url}`);
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'DGF-SEO-Bot/1.0 (Audit Scanner)'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.statusText}`);
    }

    const html = await response.text();
    const root = parse(html);

    const title = root.querySelector('title')?.text || '';
    const description = root.querySelector('meta[name="description"]')?.getAttribute('content') || '';
    const h1Count = root.querySelectorAll('h1').length;
    const h2Count = root.querySelectorAll('h2').length;
    const h3Count = root.querySelectorAll('h3').length;
    const images = root.querySelectorAll('img');
    const imagesWithoutAlt = images.filter(img => !img.getAttribute('alt')).length;
    
    const body = root.querySelector('body');
    let wordCount = 0;
    if (body) {
      const text = body.textContent || '';
      wordCount = text.replace(/\s+/g, ' ').trim().split(' ').length;
    }

    const schemaScripts = root.querySelectorAll('script[type="application/ld+json"]');
    const hasSchemaMarkup = schemaScripts.length > 0;
    
    const links = root.querySelectorAll('a');
    const linksCount = links.length;
    
    const internalLinks = Array.from(new Set(
      links
        .map(a => a.getAttribute('href'))
        .filter((href): href is string => typeof href === 'string' && (href.startsWith('/') || href.startsWith(url)))
        .map(href => {
          if (href.startsWith('/')) {
            const origin = new URL(url).origin;
            return `${origin}${href}`;
          }
          return href;
        })
    )).slice(0, 10);

    const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href') || undefined;
    const ogTitle = root.querySelector('meta[property="og:title"]')?.getAttribute('content') || undefined;
    const ogDescription = root.querySelector('meta[property="og:description"]')?.getAttribute('content') || undefined;
    const viewport = root.querySelector('meta[name="viewport"]')?.getAttribute('content') || undefined;

    return {
      title,
      description,
      h1Count,
      h2Count,
      h3Count,
      wordCount,
      hasSchemaMarkup,
      imagesWithoutAlt,
      totalImages: images.length,
      linksCount,
      internalLinks,
      canonical,
      ogTitle,
      ogDescription,
      viewport
    };
  } catch (error: any) {
    console.error(`[Scanner] Error scanning ${url}:`, error);
    throw error;
  }
}
