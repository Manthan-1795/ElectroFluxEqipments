import { useEffect } from 'react';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://electrofluxpvtltd.com';
const DEFAULT_IMAGE = `${SITE_URL}/og-cover.jpg`;

/**
 * Updates document title, meta description, canonical URL, Open Graph tags,
 * and JSON-LD structured data (Organization, Product, BreadcrumbList).
 */
export default function SeoHead({
  title,
  description,
  canonicalPath,
  image = DEFAULT_IMAGE,
  type = 'website',
  breadcrumbs = [],
  product = null,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Electro Flux Equipments Pvt. Ltd.`
      : 'Electro Flux Equipments Pvt. Ltd. — Industrial Magnetic & Vibratory Solutions';
    document.title = fullTitle;

    const desc =
      description ||
      'ISO 9001:2015 certified manufacturer of lifting electromagnets, excavator magnets, magnetic separators, plate magnets, and vibrating equipments since 2005.';

    const setMeta = (attrName, attrValue, content) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const canonicalUrl = canonicalPath
      ? `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      : `${SITE_URL}${window.location.pathname}`;

    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:site_name', 'Electro Flux Equipments Pvt. Ltd.');

    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', canonicalUrl);

    // JSON-LD Structured Data
    const schemas = [];

    if (breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          ...breadcrumbs.map((b, idx) => ({
            '@type': 'ListItem',
            position: idx + 2,
            name: b.label,
            item: b.to ? `${SITE_URL}${b.to}` : canonicalUrl,
          })),
        ],
      });
    }

    if (product) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.short_description || product.introduction || desc,
        image: product.primary_image_url || image,
        brand: {
          '@type': 'Brand',
          name: 'Electro Flux Equipments Pvt. Ltd.',
        },
        manufacturer: {
          '@type': 'Organization',
          name: 'Electro Flux Equipments Pvt. Ltd.',
          url: SITE_URL,
        },
        url: canonicalUrl,
      });
    }

    let scriptEl = document.getElementById('seo-jsonld-dynamic');
    if (schemas.length > 0) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = 'seo-jsonld-dynamic';
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, canonicalPath, image, type, breadcrumbs, product]);

  return null;
}
