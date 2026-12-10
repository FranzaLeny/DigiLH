import type { Metadata } from 'next';

import cfg from '../../../config.json';
import { INDEX_ROBOTS, IS_INDEXABLE, NO_INDEX_ROBOTS } from './seo-config';

const { meta, siteSection, imageRemotePatterns, ...config } = cfg;

export const APP_LOCALE = { direction: 'ltr', lang: config.locale || 'id' };

export const APP_LOGO_URL = config.logoUrl || '/images/logo/app-logo.webp';
export const PRESENSI_APP_DOWNLOAD_URL =
	config.presensiAppDownloadUrl || 'https://github.com/FranzaLeny/dlh-presensi-flutter/releases';

export const APP_CONFIG = { ...config, description: meta.nameDescription };
export const SECTION = siteSection;

export const SITE_NAME = `${APP_CONFIG.name}`;

const TITLE = meta.title || `${SITE_NAME} - Tata Kelola Lingkungan Hidup Kab. Lembata`;

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const TWITTER_HANDLE = config.twitterHandle || '@dlh_lembata';

const _keyWords = [
	APP_CONFIG.brandName,
	APP_CONFIG.name,
	APP_CONFIG.organization,
	`${APP_CONFIG.name} ${APP_CONFIG.brandName}`,
	'perjalanan dinas',
	'tugas dinas',
	'fungsi dinas',
	'surat menyurat',
	'pengaduan masyarakat',
	'layanan publik',
	'lingkungan hidup lembata',
	'persampahan lembata'
].map((v) => v.toLocaleLowerCase());

export const BASE_METADATA: Metadata = {
	title: { default: TITLE, template: `%s | ${SITE_NAME}` },
	description: meta.description,
	keywords: _keyWords,
	authors: [{ name: config.creator }, { name: config.organization, url: BASE_URL }],
	metadataBase: new URL(BASE_URL),
	alternates: { canonical: '/' },
	icons: {
		icon: [
			{ url: '/favicon.ico', sizes: '32x32' },
			{ url: '/icon-48x48.png', sizes: '48x48', type: 'image/png' },
			{ url: '/favicon.svg', type: 'image/svg+xml' }
		],
		apple: [{ url: '/apple-icon.png', sizes: '180x180' }]
	},
	openGraph: {
		title: TITLE,
		description: meta.ogDescription,
		url: BASE_URL,
		siteName: SITE_NAME,
		images: [
			{
				url: meta.ogImageUrl,
				width: 1200,
				height: 630,
				alt: `${SITE_NAME} - ${APP_CONFIG.organization}`,
				type: 'image/png'
			}
		],
		locale: 'id_ID',
		type: 'website'
	},
	twitter: {
		card: 'summary_large_image',
		site: TWITTER_HANDLE,
		creator: TWITTER_HANDLE,
		title: TITLE,
		description: meta.ogDescription,
		images: [
			{
				url: meta.ogImageUrl,
				width: 1200,
				height: 630,
				alt: `${SITE_NAME} - ${APP_CONFIG.organization}`
			}
		]
	},
	applicationName: SITE_NAME,
	publisher: APP_CONFIG.organization,
	formatDetection: { email: false, address: false, telephone: false },
	referrer: 'origin-when-cross-origin',
	creator: APP_CONFIG.creator
};

export const ROOT_METADATA: Metadata = {
	...BASE_METADATA,
	robots: IS_INDEXABLE ? INDEX_ROBOTS : NO_INDEX_ROBOTS
};

export const IMG_REMOTE_PATTERNS = imageRemotePatterns as {
	protocol?: 'https' | 'http' | undefined;
	hostname: string;
	port?: string | undefined;
	pathname?: string | undefined;
	search?: string | undefined;
}[];
