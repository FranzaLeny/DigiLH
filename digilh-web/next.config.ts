import type { NextConfig } from 'next';

import { IMG_REMOTE_PATTERNS } from '@/shared/config/app-config';
import {
	AUTH_ROUTE_PREFIXES,
	IS_INDEXABLE,
	NO_INDEX_HEADER_VALUE,
	PROTECTED_ROUTE_PREFIXES
} from '@/shared/config/seo-config';

const defaultDevOrigins = ['localhost', '127.0.0.1', '0.0.0.0'];
const devOriginsEnv =
	process.env.NEXT_DEV_ORIGINS?.split(',')?.map((origin) => origin.trim()) || [];
const devOrigins = [...defaultDevOrigins, ...devOriginsEnv]?.filter(Boolean);

const nextConfig: NextConfig = {
	cacheComponents: true,
	partialPrefetching: true,
	experimental: {
		serverActions: { bodySizeLimit: '4mb' },
		useTypeScriptCli: true,
		optimizePackageImports: [
			'@daypicker/react',
			'@turf/boolean-point-in-polygon',
			'@turf/helpers',
			'@aws-sdk/client-s3',
			'@aws-sdk/s3-request-presigner',
			'react-phone-number-input',
			'lucide-react',
			'date-fns',
			'lodash-es',
			'motion',
			'motion/react',
			'zod',
			'date-fns/locale',
			'html5-qrcode',
			'react-leaflet',
			'leaflet'
		]
	},
	serverExternalPackages: [],
	allowedDevOrigins: devOrigins,
	images: {
		maximumRedirects: 0,
		maximumDiskCacheSize: 200 * 1024 * 1024,
		qualities: [75, 80, 100],
		imageSizes: [100, 250, 300, 400, 500, 600, 900, 1000, 1200],
		remotePatterns: IMG_REMOTE_PATTERNS
	},
	compiler: {
		removeConsole: process.env.NODE_ENV !== 'development' ? { exclude: ['info'] } : false
	},
	headers: async () => {
		const noIndexHeaders = [{ key: 'X-Robots-Tag', value: NO_INDEX_HEADER_VALUE }];
		const staticAssetsCacheRule = {
			source: '/:path(icon-.*|favicon.ico|apple-touch-icon.*|manifest.json|site.webmanifest)',
			headers: [
				{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }
			]
		};
		if (!IS_INDEXABLE) {
			return [staticAssetsCacheRule, { source: '/:path*', headers: noIndexHeaders }];
		}

		const protectedPattern = PROTECTED_ROUTE_PREFIXES.map((p) => p.slice(1)).join('|');
		const authPattern = AUTH_ROUTE_PREFIXES.map((p) => p.slice(1)).join('|');

		return [
			staticAssetsCacheRule,
			{ source: `/:prefix(${protectedPattern})`, headers: noIndexHeaders },
			{ source: `/:prefix(${protectedPattern})/:path*`, headers: noIndexHeaders },
			{ source: `/:prefix(${authPattern})`, headers: noIndexHeaders },
			{ source: '/lapor/:laporId', headers: noIndexHeaders }
		];
	}
};

export default nextConfig;
