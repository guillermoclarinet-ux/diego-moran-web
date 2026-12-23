import type { MetadataRoute } from 'next';
import { absoluteUrl, siteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/tienda/carrito',
          '/tienda/checkout',
          '/tienda/confirmacion/',
          '/tienda/demo/',
          '/en/tienda/carrito',
          '/en/tienda/checkout',
          '/en/tienda/confirmacion/',
          '/en/tienda/demo/',
        ],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: siteUrl,
  };
}
