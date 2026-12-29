import type { MetadataRoute } from 'next';

// Read on each request: the image is built without APP_ENV, so a robots.txt made at build time blocked the live site.
export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL ?? 'http://localhost:3000';
  const isProduction = process.env.APP_ENV === 'production';
  return {
    // Staging and development are never indexed.
    rules: isProduction
      ? { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/i/', '/p/', '/r/', '/t/', '/order/', '/*/order/'] }
      : { userAgent: '*', disallow: '/' },
    sitemap: isProduction ? `${base}/sitemap.xml` : undefined,
  };
}
