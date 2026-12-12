import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://infano.care';
  const apiUrl = process.env.SITEMAP_API_URL || process.env.NEXT_PUBLIC_API_URL;

  // Static routes config
  const staticRoutes = [
    '',
    '/about',
    '/contact',
    '/gigi-the-awkward-age-book',
    '/the-support-circle',
    '/blog',
    '/schools',
    '/impact',
    '/ecosystem',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // Dynamic Blog Post routes
  let blogRoutes: MetadataRoute.Sitemap = [];

  // Do not make local builds depend on a running API server. The static routes
  // below remain valid when the API is not configured or is localhost.
  const isLocalApi = !apiUrl || /localhost|127\.0\.0\.1/.test(apiUrl);
  if (isLocalApi) {
    return staticRoutes;
  }

  try {
    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/blog/posts?page=1&limit=100`, {
      next: { revalidate: 3600 }, // Cache sitemap fetches for 1 hour
      signal: AbortSignal.timeout(5000),
    });
    
    if (res.ok) {
      const data = await res.json();
      const posts = data.items || [];
      
      blogRoutes = posts
        .filter((post: any) => post.isPublished)
        .map((post: any) => ({
          url: `${baseUrl}/blog/${post.slug}`,
          lastModified: new Date(post.updatedAt || post.createdAt || Date.now()),
          changeFrequency: 'weekly' as const,
          priority: 0.6,
        }));
    }
  } catch (error) {
    console.warn('Sitemap blog routes unavailable; using static routes.', error instanceof Error ? error.message : error);
  }

  return [...staticRoutes, ...blogRoutes];
}
