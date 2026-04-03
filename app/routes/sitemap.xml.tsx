import { createFileRoute } from '@tanstack/react-router';

const PUBLIC_ROUTES = ['/', '/legal/privacy', '/legal/terms'];

function buildSitemap(baseUrl: string): string {
  const urls = PUBLIC_ROUTES.map(
    (path) =>
      `  <url>\n    <loc>${baseUrl}${path}</loc>\n  </url>`,
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const baseUrl = (process.env.APP_URL ?? 'https://htdp.jontzi.com').replace(/\/$/, '');
        const xml = buildSitemap(baseUrl);

        return new Response(xml, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
          },
        });
      },
    },
  },
});
