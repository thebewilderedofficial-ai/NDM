import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {
  SEO_ROUTES,
  buildRouteJsonLd,
  buildSitemapXml,
  getCanonicalUrl,
  type SeoRouteMeta,
} from './src/seo';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildFallbackNoScriptHtml(route: SeoRouteMeta): string {
  const navLinks = SEO_ROUTES.map(
    (r) => `<li><a href="${r.path}">${escapeHtml(r.breadcrumbName)}</a></li>`
  ).join('');

  return `<noscript><main style="max-width:720px;margin:0 auto;padding:48px 24px;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;"><h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.description)}</p><nav aria-label="Site directory"><ul>${navLinks}</ul></nav></main></noscript>`;
}

function injectRouteSeoIntoHtml(baseHtml: string, route: SeoRouteMeta): string {
  const canonicalUrl = getCanonicalUrl(route.path);
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);

  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta name="title" content="[^"]*"\s*\/?>/i,
    `<meta name="title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta name="twitter:url" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  // Replace homepage structured data with route-specific Service/WebApplication/WebPage + BreadcrumbList schema
  html = html.replace(/\s*<!-- Structured Data:[\s\S]*?<\/script>/gi, '');
  const jsonLdScripts = buildRouteJsonLd(route)
    .map(
      (block) =>
        `    <script type="application/ld+json">\n${JSON.stringify(block, null, 2)}\n    </script>`
    )
    .join('\n');
  html = html.replace('</head>', `${jsonLdScripts}\n  </head>`);

  // Provide clean semantic HTML inside <noscript> so JS-enabled visitors never see a flash of raw HTML lines on load
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"></div>\n    ${buildFallbackNoScriptHtml(route)}`
  );

  return html;
}

function seoStaticRoutesPlugin(): Plugin {
  return {
    name: 'seo-static-routes-generator',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, 'utf-8');

      // Inject semantic fallback nav links inside <noscript> so JS-enabled visitors never see a flash of raw HTML lines on load
      const homeRoute = SEO_ROUTES.find((r) => r.path === '/');
      if (homeRoute) {
        const enrichedHome = baseHtml.replace(
          '<div id="root"></div>',
          `<div id="root"></div>\n    ${buildFallbackNoScriptHtml(homeRoute)}`
        );
        fs.writeFileSync(indexPath, enrichedHome, 'utf-8');
      }

      // Generate static HTML per sub-route (both /route.html and /route/index.html for zero-redirect HTTP 200 on Cloudflare Pages, GitHub Pages, and Express)
      for (const route of SEO_ROUTES) {
        if (route.path === '/') continue;
        const routeHtml = injectRouteSeoIntoHtml(baseHtml, route);
        const rel = route.path.replace(/^\/+/, '');

        const fileHtmlPath = path.join(distDir, `${rel}.html`);
        fs.mkdirSync(path.dirname(fileHtmlPath), {recursive: true});
        fs.writeFileSync(fileHtmlPath, routeHtml, 'utf-8');

        const dirIndexPath = path.join(distDir, rel, 'index.html');
        fs.mkdirSync(path.dirname(dirIndexPath), {recursive: true});
        fs.writeFileSync(dirIndexPath, routeHtml, 'utf-8');
      }

      // Sync dist/sitemap.xml from the single SEO_ROUTES registry
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemapXml(), 'utf-8');
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), seoStaticRoutesPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
