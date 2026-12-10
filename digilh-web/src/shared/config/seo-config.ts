import type { Metadata } from 'next';

/** Domain kanonikal production. Hanya domain ini yang boleh di-index mesin pencari. */
export const PRODUCTION_URL = 'https://www.dlhlembata.my.id';

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(
	/\/+$/,
	''
);

/** true hanya jika aplikasi berjalan di domain production (preview, staging, localhost => false). */
export const IS_INDEXABLE = SITE_URL === PRODUCTION_URL;

/**
 * Prefix route yang membutuhkan autentikasi.
 * WAJIB sinkron dengan `config.matcher` di `src/proxy.ts` (matcher harus literal statis).
 */
export const PROTECTED_ROUTE_PREFIXES = [
	'/auth',
	'/dashboard',
	'/keuangan',
	'/layanan',
	'/perencanaan',
	'/profile',
	'/sistem',
	'/umum'
] as const;

/** Route autentikasi (halaman login / reset password). */
export const AUTH_ROUTE_PREFIXES = ['/sign-in', '/forget-password'] as const;

/** Route publik yang berisi data privat (detail pengaduan). Prefix dengan trailing slash agar `/lapor` tetap ter-index. */
export const PRIVATE_PUBLIC_ROUTE_PREFIXES = ['/lapor/'] as const;

/** Route publik yang dimasukkan ke sitemap. */
export const PUBLIC_SITEMAP_ROUTES = ['/', '/berita', '/documents', '/program', '/lapor'] as const;

/** Nilai header `X-Robots-Tag` untuk halaman yang tidak boleh di-index (berlaku untuk semua mesin pencari). */
export const NO_INDEX_HEADER_VALUE = 'noindex, nofollow, noarchive, nosnippet, noimageindex';

/** Metadata robots generik (tanpa `googleBot`) agar berlaku untuk semua mesin pencari. */
export const NO_INDEX_ROBOTS: Metadata['robots'] = {
	index: false,
	follow: false,
	noarchive: true,
	nosnippet: true,
	noimageindex: true,
	nocache: true
};

export const INDEX_ROBOTS: Metadata['robots'] = {
	index: true,
	follow: true,
	'max-video-preview': -1,
	'max-image-preview': 'large',
	'max-snippet': -1
};
