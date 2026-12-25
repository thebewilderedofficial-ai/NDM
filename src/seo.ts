export const SITE_ORIGIN = "https://notoriousdigitalmedia.com";
export const SITE_NAME = "Notorious Digital Media";
export const OG_IMAGE_URL = `${SITE_ORIGIN}/og-image.jpg`;
export const OG_IMAGE_WIDTH = 1376;
export const OG_IMAGE_HEIGHT = 768;
export const SITEMAP_LASTMOD = "2026-12-25";
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export const FOUNDER_NAME = "Adnan Javid Khan";
export const FOUNDING_YEAR = "2017";
export const SOCIAL_PROFILES = [
  "https://www.instagram.com/thenotoriousdigital/",
  "https://www.facebook.com/notoriousdigitalmedia/",
] as const;

export type SeoPageKey =
  | "home"
  | "page:about"
  | "service:wikipedia"
  | "service:instagram-unban"
  | "service:username-claim"
  | "service:meta-verify"
  | "service:news-pr"
  | "service:web-development"
  | "tool:knowledge-panel-checker"
  | "legal:privacy-policy";

export interface SeoRouteMeta {
  key: SeoPageKey;
  path: string;
  heading: string;
  title: string;
  description: string;
  breadcrumbName: string;
  priority: string;
  changefreq: "weekly" | "monthly";
  schemaType: "ProfessionalService" | "AboutPage" | "Service" | "WebApplication" | "WebPage";
}

export const SEO_ROUTES: SeoRouteMeta[] = [
  {
    key: "home",
    path: "/",
    heading: "Notorious Digital Media",
    title: "Notorious Digital Media — Wikipedia, PR & Web Design",
    description:
      "Wikipedia creation and protection, Instagram recovery, username claims, social verification, press coverage, and custom websites for founders and brands.",
    breadcrumbName: "Home",
    priority: "1.0",
    changefreq: "weekly",
    schemaType: "ProfessionalService",
  },
  {
    key: "page:about",
    path: "/about",
    heading: "About Notorious Digital Media",
    title: "About Us — Our Story & Standards | Notorious Digital",
    description:
      "Learn how Notorious Digital Media helps founders, public figures, and brands build online credibility through Wikipedia, press, recovery, and web design.",
    breadcrumbName: "About Us",
    priority: "0.8",
    changefreq: "monthly",
    schemaType: "AboutPage",
  },
  {
    key: "service:wikipedia",
    path: "/services/wikipedia",
    heading: "Wikipedia Page Creation & Protection",
    title: "Wikipedia Page Creation & Protection | Notorious Digital",
    description:
      "Publish and protect an official Wikipedia page with neutral writing, source vetting, Knowledge Panel setup, and 24/7 monitoring for founders and brands.",
    breadcrumbName: "Wikipedia Page Creation",
    priority: "0.9",
    changefreq: "monthly",
    schemaType: "Service",
  },
  {
    key: "service:instagram-unban",
    path: "/services/instagram-unban",
    heading: "Instagram Account Recovery",
    title: "Instagram Account Recovery | Notorious Digital Media",
    description:
      "Recover disabled, banned, or locked Instagram accounts through direct human review escalation instead of automated appeal loops. Request a case review.",
    breadcrumbName: "Instagram Account Recovery",
    priority: "0.9",
    changefreq: "monthly",
    schemaType: "Service",
  },
  {
    key: "service:username-claim",
    path: "/services/username-claim",
    heading: "Inactive Username Claims",
    title: "Inactive Username Claims | Notorious Digital Media",
    description:
      "Claim inactive brand usernames on Instagram, X, TikTok, and YouTube and transfer them safely to your active profile. Check handle eligibility upfront.",
    breadcrumbName: "Username Claims",
    priority: "0.85",
    changefreq: "monthly",
    schemaType: "Service",
  },
  {
    key: "service:meta-verify",
    path: "/services/meta-verify",
    heading: "Social Media Verification",
    title: "Instagram & Facebook Verification | Notorious Digital",
    description:
      "Prepare your profile, align press coverage, and apply for official blue checkmark verification on Instagram and Facebook through partner review channels.",
    breadcrumbName: "Social Verification",
    priority: "0.85",
    changefreq: "monthly",
    schemaType: "Service",
  },
  {
    key: "service:news-pr",
    path: "/services/news-pr",
    heading: "Press Releases & Media Coverage",
    title: "Press Releases & News Coverage | Notorious Digital Media",
    description:
      "Earn permanent features in respected business and technology news outlets with full draft approval before publication. Strengthen your search presence.",
    breadcrumbName: "Press & Media Coverage",
    priority: "0.85",
    changefreq: "monthly",
    schemaType: "Service",
  },
  {
    key: "service:web-development",
    path: "/services/web-development",
    heading: "Custom Web Design & Development",
    title: "Custom Web Design & Development | Notorious Digital",
    description:
      "Fast, mobile-ready websites and client portals built for founders and growing brands—engineered for speed, clear messaging, and strong search visibility.",
    breadcrumbName: "Custom Websites",
    priority: "0.85",
    changefreq: "monthly",
    schemaType: "Service",
  },
  {
    key: "tool:knowledge-panel-checker",
    path: "/tools/knowledge-panel-checker",
    heading: "Google Knowledge Panel Checker",
    title: "Google Knowledge Panel Checker | Notorious Digital Media",
    description:
      "Free live lookup tool to check if any person, company, or brand has a Google Knowledge Panel, official KGMID, Wikipedia page, and verification links.",
    breadcrumbName: "Google Knowledge Panel Checker",
    priority: "0.85",
    changefreq: "weekly",
    schemaType: "WebApplication",
  },
  {
    key: "legal:privacy-policy",
    path: "/privacy-policy",
    heading: "Privacy Policy & Refund Terms",
    title: "Privacy Policy & Refund Terms | Notorious Digital Media",
    description:
      "Read how Notorious Digital Media handles client data, plus non-refundable terms for high-risk Wikipedia services and permanently delivered press articles.",
    breadcrumbName: "Privacy Policy",
    priority: "0.5",
    changefreq: "monthly",
    schemaType: "WebPage",
  },
];

export function getSeoRouteByKey(key: SeoPageKey): SeoRouteMeta {
  return SEO_ROUTES.find((r) => r.key === key) || SEO_ROUTES[0];
}

export function getServicePath(serviceId: string): string {
  const key = `service:${serviceId}` as SeoPageKey;
  const match = SEO_ROUTES.find((r) => r.key === key);
  return match ? match.path : `/services/${serviceId}`;
}

export function normalizePathname(rawPathname: string): string {
  if (!rawPathname || rawPathname === "/") return "/";
  const trimmed = rawPathname.replace(/\/+$/, "").replace(/\.html$/i, "");
  return trimmed === "" || trimmed === "/index" ? "/" : trimmed.toLowerCase();
}

export function getSeoRouteByPath(rawPathname: string): SeoRouteMeta | null {
  const normalized = normalizePathname(rawPathname);
  return SEO_ROUTES.find((r) => r.path === normalized) || null;
}

export function getCanonicalUrl(path: string): string {
  return path === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`;
}

function setMetaTag(attr: "name" | "property", key: string, content: string) {
  if (typeof document === "undefined") return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonicalLink(href: string) {
  if (typeof document === "undefined") return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function applyRouteSeo(route: SeoRouteMeta) {
  if (typeof document === "undefined") return;
  const canonicalUrl = getCanonicalUrl(route.path);

  document.title = route.title;
  setMetaTag("name", "title", route.title);
  setMetaTag("name", "description", route.description);
  setCanonicalLink(canonicalUrl);

  setMetaTag("property", "og:url", canonicalUrl);
  setMetaTag("property", "og:title", route.title);
  setMetaTag("property", "og:description", route.description);
  setMetaTag("name", "twitter:url", canonicalUrl);
  setMetaTag("name", "twitter:title", route.title);
  setMetaTag("name", "twitter:description", route.description);
}

export function buildSitemapXml(): string {
  const entries = SEO_ROUTES.map(
    (route) => `  <url>
    <loc>${getCanonicalUrl(route.path)}</loc>
    <lastmod>${SITEMAP_LASTMOD}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  ).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

export function buildRouteJsonLd(route: SeoRouteMeta): Record<string, unknown>[] {
  const url = getCanonicalUrl(route.path);
  const breadcrumb: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: route.breadcrumbName,
        item: url,
      },
    ],
  };

  const orgEntity: Record<string, unknown> = {
    "@type": "ProfessionalService",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    legalName: SITE_NAME,
    alternateName: "Notorious Agency",
    url: `${SITE_ORIGIN}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_ORIGIN}/favicon-512x512.png`,
      width: 512,
      height: 512,
    },
    image: {
      "@type": "ImageObject",
      url: OG_IMAGE_URL,
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
    },
    foundingDate: FOUNDING_YEAR,
    founder: {
      "@type": "Person",
      name: FOUNDER_NAME,
      jobTitle: "Founder & CEO",
      worksFor: { "@id": ORGANIZATION_ID },
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Baramulla",
      addressRegion: "Jammu and Kashmir",
      addressCountry: "IN",
    },
    email: "notoriousdigitalmedia@gmail.com",
    telephone: "+919103908189",
    areaServed: "Global",
    sameAs: [...SOCIAL_PROFILES],
    description:
      "Notorious Digital Media helps founders, public figures, and companies build lasting online credibility through Wikipedia publishing, Instagram recovery, username claims, verification guidance, press placements, and custom websites.",
    knowsAbout: [
      "Wikipedia Page Creation and Maintenance",
      "Google Knowledge Panel Optimization",
      "Instagram Account Recovery",
      "Inactive Username Claims",
      "Social Media Verification",
      "Public Relations and Media Coverage",
      "Custom Web Design and Development",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "notoriousdigitalmedia@gmail.com",
      telephone: "+919103908189",
      availableLanguage: ["English"],
    },
  };

  if (route.schemaType === "Service") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: route.heading,
        description: route.description,
        url,
        areaServed: "Global",
        provider: {
          "@id": ORGANIZATION_ID,
        },
      },
      {
        "@context": "https://schema.org",
        ...orgEntity,
      },
      breadcrumb,
    ];
  }

  if (route.schemaType === "WebApplication") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: route.heading,
        description: route.description,
        url,
        applicationCategory: "BusinessApplication",
        operatingSystem: "All",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        provider: {
          "@id": ORGANIZATION_ID,
        },
      },
      {
        "@context": "https://schema.org",
        ...orgEntity,
      },
      breadcrumb,
    ];
  }

  if (route.schemaType === "AboutPage") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: route.heading,
        description: route.description,
        url,
        isPartOf: {
          "@type": "WebSite",
          "@id": WEBSITE_ID,
          name: SITE_NAME,
          url: `${SITE_ORIGIN}/`,
          publisher: { "@id": ORGANIZATION_ID },
        },
        mainEntity: orgEntity,
      },
      breadcrumb,
    ];
  }

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: route.heading,
      description: route.description,
      url,
      isPartOf: {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
        publisher: { "@id": ORGANIZATION_ID },
      },
      about: { "@id": ORGANIZATION_ID },
    },
    {
      "@context": "https://schema.org",
      ...orgEntity,
    },
    breadcrumb,
  ];
}
