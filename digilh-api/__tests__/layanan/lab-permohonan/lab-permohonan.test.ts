import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Lab Permohonan Module', () => {
	let adminHeader: Record<string, string>;
	let parameterId: string;
	let metodeId: string;
	let titikPantauId: string;
	let createdPermohonanId: string;
	let autoTitikPermohonanId: string;
	const nonExistentId = '01900000-0000-7000-8000-000000000000';

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();

		// 1. Create a parameter
		const paramRes = await app.request('/layanan/lab/parameter', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				namaParameter: 'Nitrat (NO3-N) Test',
				kelompok: 'Kimia Anorganik',
				satuan: 'mg/L'
			})
		});
		const paramData = (await paramRes.json()) as any;
		parameterId = paramData.id;

		// 2. Create a metode for that parameter
		const metodeRes = await app.request(`/layanan/lab/parameter/${parameterId}/metode`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ namaMetode: 'Spektrofotometri Kadmium', biaya: '50000.00' })
		});
		const metodeData = (await metodeRes.json()) as any;
		metodeId = metodeData.id;

		// 3. Create a titik pantau
		const titikRes = await app.request('/layanan/lab/titik-pantau', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Titik Uji Air Bersih PDAM', alamat: 'Kecamatan Nubatukan' })
		});
		const titikData = (await titikRes.json()) as any;
		titikPantauId = titikData.id;
	});

	describe('POST /layanan/lab/permohonan', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request('/layanan/lab/permohonan', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					jenis: 'Instansi Pemerintah',
					tanggal: '2026-03-10',
					namaPemohon: 'Dinas Kesehatan Lembata',
					kontakPemohon: '081234567890',
					namaLokasi: 'Sumber Mata Air Waikomo',
					alamatLokasi: 'Kelurahan Lewoleba Tengah',
					parameter: [
						{
							parameterId,
							metodeId,
							namaParameter: 'Nitrat (NO3-N)',
							satuan: 'mg/L',
							metode: 'Spektrofotometri Kadmium',
							biaya: '50000.00'
						}
					]
				})
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is invalid', async () => {
			const res = await app.request('/layanan/lab/permohonan', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ jenis: '', tanggal: 'not-a-date', parameter: [] })
			});

			expect(res.status).toBe(400);
		});

		it('should return 201 when creating permohonan with existing titikPantauId', async () => {
			const res = await app.request('/layanan/lab/permohonan', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					jenis: 'Instansi Pemerintah',
					tanggal: '2026-03-10',
					namaPemohon: 'Dinas Kesehatan Lembata',
					kontakPemohon: '081234567890',
					alamatPemohon: 'Jl. Trans Lembata',
					titikPantauId,
					namaLokasi: 'Sumber Mata Air Waikomo',
					alamatLokasi: 'Kelurahan Lewoleba Tengah',
					latitude: '-8.37450000',
					longitude: '123.55120000',
					catatan: 'Pengujian kualitas air minum warga',
					parameter: [
						{
							parameterId,
							metodeId,
							namaParameter: 'Nitrat (NO3-N)',
							satuan: 'mg/L',
							metode: 'Spektrofotometri Kadmium',
							biaya: '50000.00'
						}
					]
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data).toHaveProperty('nomor');
			expect(data.namaPemohon).toBe('Dinas Kesehatan Lembata');
			expect(data.totalBiaya).toBe('50000.00');
			expect(data.titikPantauId).toBe(titikPantauId);
			expect(data.status).toBe(STATUS.ACCEPTED);

			createdPermohonanId = data.id;
		});

		it('should return 201 and auto-create titik pantau when titikPantauId is null/omitted', async () => {
			const res = await app.request('/layanan/lab/permohonan', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					jenis: 'Perorangan',
					tanggal: '2026-03-11',
					namaPemohon: 'Bapak Markus Kleden',
					kontakPemohon: '082198765432',
					namaLokasi: 'Sumur Gali Lokasi Baru',
					alamatLokasi: 'Desa Rayuan Barat',
					parameter: [
						{
							parameterId,
							metodeId,
							namaParameter: 'Nitrat (NO3-N)',
							satuan: 'mg/L',
							metode: 'Spektrofotometri Kadmium',
							biaya: '50000.00'
						}
					]
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.titikPantauId).toBeDefined();
			expect(typeof data.titikPantauId).toBe('string');

			autoTitikPermohonanId = data.id;
		});
	});

	describe('GET /layanan/lab/permohonan', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request('/layanan/lab/permohonan', { method: 'GET' });

			expect(res.status).toBe(401);
		});

		it('should return 200 with list of permohonan', async () => {
			const res = await app.request('/layanan/lab/permohonan', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should filter permohonan by jenis', async () => {
			const res = await app.request('/layanan/lab/permohonan?jenis=Perorangan', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].jenis).toBe('Perorangan');
		});

		it('should filter permohonan by status', async () => {
			const res = await app.request('/layanan/lab/permohonan?status=0', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
		});

		it('should filter permohonan by search', async () => {
			const res = await app.request('/layanan/lab/permohonan?search=Uji', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
		});
	});

	describe('GET /layanan/lab/permohonan/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'GET'
			});

			expect(res.status).toBe(401);
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${nonExistentId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 200 with detail of permohonan including parameters', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdPermohonanId);
			expect(data.namaPemohon).toBe('Dinas Kesehatan Lembata');
			expect(Array.isArray(data.parameter)).toBe(true);
			expect(data.parameter.length).toBe(1);
			expect(data.parameter[0].namaParameter).toBe('Nitrat (NO3-N)');
		});
	});

	describe('PATCH /layanan/lab/permohonan/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ catatan: 'Perubahan catatan' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is empty', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({})
			});

			expect(res.status).toBe(400);
		});

		it('should return 400 when status update is mixed with content fields', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ catatan: 'Catatan baru', status: STATUS.PENDING })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status sistem tidak boleh digabung');
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${nonExistentId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ catatan: 'Permohonan tidak ada' })
			});

			expect(res.status).toBe(404);
		});

		it('should return 200 when updating permohonan content', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ catatan: 'Catatan diperbarui setelah konfirmasi jadwal' })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.catatan).toBe('Catatan diperbarui setelah konfirmasi jadwal');
		});

		it('should return 200 when updating parameter list and compute totalBiaya from master metode', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					parameter: [
						{
							parameterId,
							metodeId,
							namaParameter: 'Nitrat (NO3-N) Duplo',
							satuan: 'mg/L',
							metode: 'Spektrofotometri Kadmium',
							biaya: '75000.00'
						}
					]
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.totalBiaya).toBe('50000.00');
		});

		it('should return 400 METODE_PARAMETER_NOT_FOUND when metodeId does not belong to parameterId', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					parameter: [
						{
							parameterId,
							metodeId: '01950000-0000-7000-8000-000000000999',
							namaParameter: 'Nitrat (NO3-N)',
							satuan: 'mg/L',
							metode: 'Invalid Metode',
							biaya: '50000.00'
						}
					]
				})
			});

			expect(res.status).toBe(400);
			const err = (await res.json()) as any;
			expect(err.errorCode).toBe('METODE_PARAMETER_NOT_FOUND');
		});

		it('should handle parallel permohonan creation without nomorUrut race condition', async () => {
			const payload = {
				jenis: 'AIR',
				tanggal: '2026-05-10',
				namaPemohon: 'Pemohon Paralel',
				kontakPemohon: '08123456789',
				titikPantauId,
				namaLokasi: 'Lokasi Paralel',
				alamatLokasi: 'Alamat Paralel',
				parameter: [
					{
						parameterId,
						metodeId,
						namaParameter: 'Nitrat (NO3-N)',
						satuan: 'mg/L',
						metode: 'Spektrofotometri Kadmium',
						biaya: '50000.00'
					}
				]
			};

			const [r1, r2] = await Promise.all([
				app.request('/layanan/lab/permohonan', {
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify(payload)
				}),
				app.request('/layanan/lab/permohonan', {
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify(payload)
				})
			]);

			expect(r1.status).toBe(201);
			expect(r2.status).toBe(201);
			const d1 = (await r1.json()) as any;
			const d2 = (await r2.json()) as any;
			expect(d1.nomorUrut).not.toBe(d2.nomorUrut);
			expect(d1.nomor).toMatch(/^\d{2} \d{2} \d{3,} \d{2}$/);

			await Promise.all([
				app.request(`/layanan/lab/permohonan/${d1.id}`, { method: 'DELETE', headers: adminHeader }),
				app.request(`/layanan/lab/permohonan/${d2.id}`, { method: 'DELETE', headers: adminHeader })
			]);
		});

		it('should return 422 when attempting to modify content of a finalized permohonan', async () => {
			// Set status to FINALIZED
			await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.FINALIZED })
			});

			// Attempt content update
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ catatan: 'Gagal Update Finalized' })
			});

			expect(res.status).toBe(422);

			// Revert to ACTIVE
			await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		});

		it('should return 200 when updating status only', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.status).toBe(STATUS.ACTIVE);
		});
	});

	describe('DELETE /layanan/lab/permohonan/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'DELETE'
			});

			expect(res.status).toBe(401);
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${nonExistentId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 422 when attempting to delete a finalized permohonan', async () => {
			// Update status to FINALIZED
			await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.FINALIZED })
			});

			const delRes = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(delRes.status).toBe(422);
			const err = (await delRes.json()) as any;
			expect(err.errorCode).toBe('PERMOHONAN_LOCKED');

			// Revert status to ACTIVE
			await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		});

		it('should return 200 when deleting permohonan', async () => {
			const res = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			const getRes = await app.request(`/layanan/lab/permohonan/${createdPermohonanId}`, {
				method: 'GET',
				headers: adminHeader
			});
			expect(getRes.status).toBe(404);

			// Clean up autoTitikPermohonan
			await app.request(`/layanan/lab/permohonan/${autoTitikPermohonanId}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});
	});
});
