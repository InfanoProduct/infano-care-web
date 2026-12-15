import { NextResponse } from 'next/server';

export const revalidate = 1800;

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://infano.care').replace(/\/+$/, '');
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4005/api').replace(/\/+$/, '');

  try {
    const res = await fetch(`${apiUrl}/shop/feed.xml?siteUrl=${encodeURIComponent(baseUrl)}`, {
      next: { revalidate: 1800 },
    });
    if (res.ok) {
      const xml = await res.text();
      return new NextResponse(xml, {
        status: 200,
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
        },
      });
    }
  } catch {
    // Fall through to empty valid RSS channel if API is unreachable during build
  }

  const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Infano Care Product Feed</title>
    <link>${baseUrl}</link>
    <description>All active Infano Care offerings and products.</description>
  </channel>
</rss>`;

  return new NextResponse(fallbackXml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
