import React, { useEffect } from 'react';

export const SITE_URL = 'https://darunnajath.online';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
export const SITE_NAME = 'Tharbiyah – Darunnajath Mundambra SLMS';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string;
  robots?: string;
  ogType?: string;
  ogImage?: string;
  ogImageAlt?: string;
  includeStructuredData?: boolean;
}

const upsertMetaTag = (attrName: 'name' | 'property', attrValue: string, content: string) => {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonicalLink = (href?: string) => {
  const existing = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!href) {
    if (existing) existing.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', href);
  } else {
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', href);
    document.head.appendChild(link);
  }
};

export const HOME_STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'EducationalOrganization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Darunnajath Madrasa, Mundambra',
      alternateName: 'Darunnajath Mundambra',
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
        width: 1024,
        height: 1024,
      },
      email: 'darunnajathmundambra@gmail.com',
      telephone: '+91-7306426930',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Mundambra',
        addressLocality: 'Malappuram',
        addressRegion: 'Kerala',
        postalCode: '673639',
        addressCountry: 'IN',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: 'Tharbiyah SLMS',
      url: `${SITE_URL}/`,
      inLanguage: ['en-IN', 'ml-IN'],
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: 'Tharbiyah | Darunnajath Madrasa Student Learning Management System',
      description:
        "Tharbiyah is the Student Learning Management System of Darunnajath Madrasa, Mundambra. Helping teachers, parents, and management monitor students' learning, academic progress, and attendance.",
      isPartOf: {
        '@id': `${SITE_URL}/#website`,
      },
      about: {
        '@id': `${SITE_URL}/#organization`,
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
      },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#application`,
      name: 'Tharbiyah SLMS',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS (PWA)',
      url: `${SITE_URL}/`,
      description:
        'A Student Learning Management System built for Darunnajath Madrasa, Mundambra to track academic marks, Quran & Hifz recitation, daily attendance, and practical Adab scores.',
      provider: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
  ],
};

/**
 * Route-level SEO metadata controller for public and private pages.
 * Ensures public landing pages are cleanly indexed while auth and role portals emit strict noindex directives.
 */
export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  canonicalPath,
  keywords,
  robots = 'noindex, nofollow',
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = 'Tharbiyah – Darunnajath Madrasa Student Learning Management System',
  includeStructuredData = false,
}) => {
  useEffect(() => {
    document.title = title;

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', robots);
    upsertMetaTag('name', 'googlebot', robots);

    if (keywords) {
      upsertMetaTag('name', 'keywords', keywords);
    }

    const canonicalUrl = canonicalPath !== undefined
      ? `${SITE_URL}${canonicalPath === '/' ? '/' : canonicalPath}`
      : undefined;

    upsertCanonicalLink(canonicalUrl);

    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:site_name', SITE_NAME);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:locale', 'en_IN');
    if (canonicalUrl) {
      upsertMetaTag('property', 'og:url', canonicalUrl);
    }
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('property', 'og:image:secure_url', ogImage);
    upsertMetaTag('property', 'og:image:width', '1200');
    upsertMetaTag('property', 'og:image:height', '630');
    upsertMetaTag('property', 'og:image:alt', ogImageAlt);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);
    upsertMetaTag('name', 'twitter:image:alt', ogImageAlt);

    const jsonLdEl = document.getElementById('tharbiyah-jsonld');
    if (includeStructuredData) {
      if (!jsonLdEl) {
        const script = document.createElement('script');
        script.id = 'tharbiyah-jsonld';
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(HOME_STRUCTURED_DATA);
        document.head.appendChild(script);
      }
    } else if (jsonLdEl) {
      jsonLdEl.remove();
    }
  }, [
    title,
    description,
    canonicalPath,
    keywords,
    robots,
    ogType,
    ogImage,
    ogImageAlt,
    includeStructuredData,
  ]);

  return null;
};
