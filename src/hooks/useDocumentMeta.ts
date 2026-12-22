import { useEffect } from 'react';
import { SITE } from '../data/site';

interface DocumentMetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown>[];
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function useDocumentMeta({ title, description, canonicalPath, jsonLd }: DocumentMetaOptions) {
  useEffect(() => {
    document.title = title;

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    if (canonicalPath) {
      const canonicalUrl = `${SITE.url}${canonicalPath}`;
      let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonicalUrl);
      setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    }

    const injectedScripts: HTMLScriptElement[] = [];
    if (jsonLd && jsonLd.length > 0) {
      for (const schema of jsonLd) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.dataset.devbenchLd = 'true';
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
        injectedScripts.push(script);
      }
    }

    return () => {
      for (const script of injectedScripts) {
        script.remove();
      }
    };
  }, [title, description, canonicalPath, jsonLd]);
}
