import type { MetadataRoute } from 'next';

import { getServerBeritaSitemapData } from '@/features/layanan/berita/actions';
import { IS_INDEXABLE, PUBLIC_SITEMAP_ROUTES, SITE_URL } from '@/shared/config/seo-config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	if (!IS_INDEXABLE) return [];

	const staticRoutes: MetadataRoute.Sitemap = PUBLIC_SITEMAP_ROUTES.map((path) => ({
		url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
		changeFrequency: path === '/' || path === '/berita' ? 'daily' : 'weekly',
		priority: path === '/' ? 1 : 0.8
	}));

	const berita = await getServerBeritaSitemapData();
	const beritaRoutes: MetadataRoute.Sitemap = berita
		.filter((item) => Boolean(item.slug))
		.map((item) => ({
			url: `${SITE_URL}/berita/${encodeURIComponent(item.slug)}`,
			lastModified: item.updatedAt || item.publishedAt || item.createdAt,
			changeFrequency: 'weekly',
			priority: 0.6
		}));

	return [...staticRoutes, ...beritaRoutes];
}
