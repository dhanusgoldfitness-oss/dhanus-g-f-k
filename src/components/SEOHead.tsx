import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
}

export const SEOHead = ({ 
  title, 
  description, 
  keywords, 
  canonical,
  ogTitle,
  ogDescription,
  ogImage,
  ogUrl
}: SEOHeadProps) => {
  useEffect(() => {
    // Title
    document.title = title.includes('DGF') ? title : `${title} | DGF AI SEO`;
    
    // Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // Keywords
    if (keywords) {
      let metaKey = document.querySelector('meta[name="keywords"]');
      if (!metaKey) {
        metaKey = document.createElement('meta');
        metaKey.setAttribute('name', 'keywords');
        document.head.appendChild(metaKey);
      }
      metaKey.setAttribute('content', keywords);
    }

    // Canonical
    if (canonical) {
      let linkCan = document.querySelector('link[rel="canonical"]');
      if (!linkCan) {
        linkCan = document.createElement('link');
        linkCan.setAttribute('rel', 'canonical');
        document.head.appendChild(linkCan);
      }
      linkCan.setAttribute('href', canonical);
    }

    // OpenGraph Tags helper
    const setOgTag = (property: string, content: string) => {
      let ogTag = document.querySelector(`meta[property="${property}"]`);
      if (!ogTag) {
        ogTag = document.createElement('meta');
        ogTag.setAttribute('property', property);
        document.head.appendChild(ogTag);
      }
      ogTag.setAttribute('content', content);
    };

    setOgTag('og:title', ogTitle || title);
    setOgTag('og:description', ogDescription || description);
    setOgTag('og:type', 'website');
    if (ogImage) setOgTag('og:image', ogImage);
    if (ogUrl) setOgTag('og:url', ogUrl);

  }, [title, description, keywords, canonical, ogTitle, ogDescription, ogImage, ogUrl]);

  return null;
};

export default SEOHead;

