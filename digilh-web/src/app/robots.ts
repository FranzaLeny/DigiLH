import type { MetadataRoute } from 'next';

import {
	AUTH_ROUTE_PREFIXES,
	IS_INDEXABLE,
	PRIVATE_PUBLIC_ROUTE_PREFIXES,
	PROTECTED_ROUTE_PREFIXES,
	SITE_URL
} from '@/shared/config/seo-config';

export default function robots(): MetadataRoute.Robots {
	if (!IS_INDEXABLE) {
		return { rules: { userAgent: '*', disallow: '/' } };
	}

	return {
		rules: {
			userAgent: '*',
			allow: '/',
			disallow: [
				...PROTECTED_ROUTE_PREFIXES,
				...AUTH_ROUTE_PREFIXES,
				...PRIVATE_PUBLIC_ROUTE_PREFIXES,
				'/*?callbackUrl='
			]
		},
		sitemap: `${SITE_URL}/sitemap.xml`
	};
}
