export async function register() {
	// Pastikan hanya jalan di Node.js runtime (bukan Edge)
	if (process.env.NEXT_RUNTIME === 'nodejs') {
		console.info('=== [digilh-web] Environment Variables ===');
		console.info({
			NODE_ENV: process.env.NODE_ENV,
			SSR_API_URL: process.env.NEXT_API_URL || process.env.NEXT_PUBLIC_API_URL || '',
			CSR_API_URL: process.env.NEXT_PUBLIC_API_URL || '',
			CSR_API_PORT: process.env.NEXT_PUBLIC_API_PORT || '',
			APP_URL: process.env.NEXT_PUBLIC_APP_URL || ''
		});
		console.info('==========================================');
	}
}
