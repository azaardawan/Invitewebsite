import { afterEach, describe, expect, it, vi } from 'vitest';
import robots, { dynamic } from '@/app/robots';

afterEach(() => vi.unstubAllEnvs());

describe('robots.txt', () => {
  it('is made on each request, never at build time (the image is built without APP_ENV)', () => {
    expect(dynamic).toBe('force-dynamic');
  });

  it('lets search engines in on the live site only, never to private pages', () => {
    vi.stubEnv('APP_URL', 'https://example.com');
    vi.stubEnv('APP_ENV', 'production');
    const live = robots();
    expect(live.rules).toMatchObject({ allow: '/', disallow: expect.arrayContaining(['/admin', '/i/', '/p/', '/r/', '/order/']) });
    expect(live.sitemap).toBe('https://example.com/sitemap.xml');

    vi.stubEnv('APP_ENV', 'staging');
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' }, sitemap: undefined });
  });
});
