import { createContext, useContext, useEffect } from 'react';
import { SITE_URL, seo as defaults } from '../content/site';

export interface HeadData {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'product' | 'article';
  noindex?: boolean;
  jsonLd?: object[];
}

/** During prerender, pages write their head data here; in the browser it is unused. */
export const HeadCollector = createContext<{ head?: HeadData } | null>(null);

const abs = (p: string) => (p.startsWith('http') ? p : `${SITE_URL}${p}`);

export function headTags(h: HeadData): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const url = abs(h.path);
  const image = abs(h.image ?? '/assets/brand/og-image.jpg');
  const tags = [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    h.noindex ? `<meta name="robots" content="noindex" />` : '',
    `<meta property="og:type" content="${h.type ?? 'website'}" />`,
    `<meta property="og:site_name" content="VedikCare" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:locale" content="${defaults.locale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(h.jsonLd ?? []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ];
  return tags.filter(Boolean).join('\n    ');
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** Declares the page's metadata. Works for prerendered HTML and client-side navigation. */
export function Seo(props: HeadData) {
  const collector = useContext(HeadCollector);
  if (collector) collector.head = props;

  const ld = JSON.stringify(props.jsonLd ?? []);
  useEffect(() => {
    const url = abs(props.path);
    document.title = props.title;
    setMeta('name', 'description', props.description);
    setMeta('property', 'og:title', props.title);
    setMeta('property', 'og:description', props.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', props.type ?? 'website');
    setMeta('property', 'og:image', abs(props.image ?? '/assets/brand/og-image.jpg'));
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (props.noindex) {
      if (!robots) {
        robots = document.createElement('meta');
        robots.name = 'robots';
        document.head.appendChild(robots);
      }
      robots.content = 'noindex';
    } else robots?.remove();
    document.head.querySelectorAll('script[data-ld]').forEach((s) => s.remove());
    document.head.querySelectorAll('script[type="application/ld+json"]:not([data-ld])').forEach((s) => s.remove());
    for (const obj of JSON.parse(ld) as object[]) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.ld = '';
      s.textContent = JSON.stringify(obj);
      document.head.appendChild(s);
    }
  }, [props.title, props.description, props.path, props.image, props.type, props.noindex, ld]);

  return null;
}

/* ---------------------------------------------------------- structured data */

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'VedikCare',
  url: SITE_URL,
  logo: `${SITE_URL}/assets/brand/logo-mark.webp`,
  email: 'contact@vedikcare.in',
  legalName: 'Vedik Nutra (OPC) Pvt. Ltd.',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'FL-602, Swarnvilla-1, Opp. Swarsangini, Vesu',
    addressLocality: 'Surat',
    addressRegion: 'Gujarat',
    postalCode: '395007',
    addressCountry: 'IN',
  },
};

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

/** Same Product facts the live site publishes, with availability and the canonical offer URL. */
export const productLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'VedikCare Protein Powder – Chocolate Flavour',
  description: defaults.description,
  sku: 'vc-protein-chocolate-28x36g',
  image: [`${SITE_URL}/assets/product/sachet-front.webp`, `${SITE_URL}/assets/brand/og-image.jpg`],
  brand: { '@type': 'Brand', name: 'VedikCare' },
  manufacturer: { '@type': 'Organization', name: 'S. B. Biotech Herbals Pvt. Ltd.', address: '16, G.I.D.C., Kabilpore, Navsari-396424 (Guj.), India' },
  size: '28 sachets × 36 g (1008 g)',
  additionalProperty: [
    { '@type': 'PropertyValue', name: 'Protein per sachet', value: '24 g' },
    { '@type': 'PropertyValue', name: 'Energy per sachet', value: '138 kcal' },
    { '@type': 'PropertyValue', name: 'Added sugar', value: '0 g' },
    { '@type': 'PropertyValue', name: 'Probiotic', value: 'Bacillus coagulans (MTCC 5856), 1 billion CFU per serving' },
    { '@type': 'PropertyValue', name: 'Diet', value: 'Vegetarian' },
    { '@type': 'PropertyValue', name: 'Flavour', value: 'Chocolate' },
  ],
  offers: {
    '@type': 'Offer',
    price: '2239.20',
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    url: `${SITE_URL}/shop`,
    seller: { '@type': 'Organization', name: 'Vedik Nutra (OPC) Pvt. Ltd.' },
  },
};
