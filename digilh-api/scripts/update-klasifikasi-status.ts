import { sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';

const main = async () => {
	console.info('Menjalankan pembaruan status klasifikasi surat...');

	const result = await db.execute(sql`
        UPDATE dt_umum_surat_klasifikasi k
        SET status = ${STATUS.LOCKED}, updated_at = now()
        WHERE NOT EXISTS (
            SELECT 1 FROM dt_umum_penomoran p WHERE p.klasifikasi_id = k.id
        )
        RETURNING id
    `);

	// Hati-hati: bentuk hasil tergantung driver. Cobalah hitung baris jika memungkinkan.
	let count = 0 as number;
	try {
		if (Array.isArray(result)) count = result.length;
		else if (typeof (result as any).rowCount === 'number') count = (result as any).rowCount;
		else if (typeof (result as any).length === 'number') count = (result as any).length;
	} catch {
		// ignore
	}

	console.info(`Selesai. Jumlah baris yang diperbarui: ${count}`);
};

main()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error('Terjadi error:', err);
		process.exit(1);
	});
