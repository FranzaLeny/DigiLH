import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

describe('Lab Parameter Module', () => {
	let adminHeader: Record<string, string>;
	let userHeader: Record<string, string>;
	let createdParameterId: string;
	let secondaryParameterId: string;
	let createdMetodeId: string;
	const nonExistentId = '01900000-0000-7000-8000-000000000000';

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();
		userHeader = await getAuthUserHeaderByUsername({
			username: 'lab_param_user_test',
			password: 'password123',
			email: 'lab_param_user_test@example.com',
			name: 'Lab Parameter Test User'
		});
	});

	describe('POST /layanan/lab/parameter', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request('/layanan/lab/parameter', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ namaParameter: 'pH Air', kelompok: 'Fisika', satuan: 'pH Unit' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is invalid', async () => {
			const res = await app.request('/layanan/lab/parameter', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ namaParameter: '', kelompok: '', satuan: '' })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('message');
		});

		it('should return 201 when creating parameter as admin', async () => {
			const res = await app.request('/layanan/lab/parameter', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					namaParameter: 'Derajat Keasaman (pH)',
					kelompok: 'Fisika-Kimia',
					satuan: 'Unit pH',
					urutan: 1
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.namaParameter).toBe('Derajat Keasaman (pH)');
			expect(data.kelompok).toBe('Fisika-Kimia');
			expect(data.status).toBe(STATUS.ACTIVE);

			createdParameterId = data.id;

			// Create secondary parameter to test mismatched relations later
			const res2 = await app.request('/layanan/lab/parameter', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					namaParameter: 'Biological Oxygen Demand (BOD5)',
					kelompok: 'Kimia Organik',
					satuan: 'mg/L',
					urutan: 2
				})
			});
			const data2 = (await res2.json()) as any;
			secondaryParameterId = data2.id;
		});
	});

	describe('GET /layanan/lab/parameter', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request('/layanan/lab/parameter', { method: 'GET' });

			expect(res.status).toBe(401);
		});

		it('should return 200 with list of parameters', async () => {
			const res = await app.request('/layanan/lab/parameter', { method: 'GET', headers: adminHeader });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should filter parameters by search keyword', async () => {
			const res = await app.request('/layanan/lab/parameter?search=Keasaman', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].namaParameter).toContain('Keasaman');
		});

		it('should filter parameters by kelompok', async () => {
			const res = await app.request('/layanan/lab/parameter?kelompok=Fisika-Kimia', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].kelompok).toBe('Fisika-Kimia');
		});
	});

	describe('GET /layanan/lab/parameter/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, { method: 'GET' });

			expect(res.status).toBe(401);
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/parameter/${nonExistentId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 200 with detail of parameter', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdParameterId);
			expect(data.namaParameter).toBe('Derajat Keasaman (pH)');
		});
	});

	describe('PATCH /layanan/lab/parameter/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ namaParameter: 'pH' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is empty', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({})
			});

			expect(res.status).toBe(400);
		});

		it('should return 400 when status update is mixed with other fields', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ namaParameter: 'pH Baru', status: STATUS.INACTIVE })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status tidak boleh digabung');
		});

		it('should return 200 when updating parameter details', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ namaParameter: 'Derajat Keasaman (pH) Terkalibrasi', satuan: 'pH' })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.namaParameter).toBe('Derajat Keasaman (pH) Terkalibrasi');
			expect(data.satuan).toBe('pH');
		});

		it('should return 422 when attempting to modify content of a locked parameter', async () => {
			// Lock parameter
			await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});

			// Attempt content update
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ namaParameter: 'Gagal Update Locked' })
			});

			expect(res.status).toBe(422);

			// Revert to ACTIVE
			await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		});
	});

	describe('POST /layanan/lab/parameter/:id/metode', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}/metode`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ namaMetode: 'SNI 06-6989.11-2004', biaya: '25000' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 404 if parameter does not exist', async () => {
			const res = await app.request(`/layanan/lab/parameter/${nonExistentId}/metode`, {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ namaMetode: 'SNI 06-6989.11-2004', biaya: '25000' })
			});

			expect(res.status).toBe(404);
		});

		it('should return 400 when body is invalid', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}/metode`, {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ namaMetode: '', biaya: '' })
			});

			expect(res.status).toBe(400);
		});

		it('should return 201 when adding metode as admin', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}/metode`, {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					namaMetode: 'SNI 06-6989.11-2004 (Elektrometri)',
					biaya: '35000.00',
					dasarHukumBiaya: 'Perda Retribusi Daerah No. 4 Tahun 2024',
					keterangan: 'Pengukuran menggunakan pH meter terkalibrasi'
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.parameterId).toBe(createdParameterId);
			expect(data.namaMetode).toBe('SNI 06-6989.11-2004 (Elektrometri)');
			expect(data.biaya).toBe('35000.00');

			createdMetodeId = data.id;
		});
	});

	describe('PATCH /layanan/lab/parameter/:id/metode/:metodeId', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ biaya: '40000.00' })
				}
			);

			expect(res.status).toBe(401);
		});

		it('should return 404 if metode belongs to another parameter', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${secondaryParameterId}/metode/${createdMetodeId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ biaya: '40000.00' }) }
			);

			expect(res.status).toBe(404);
			const data = (await res.json()) as any;
			expect(data.errorCode).toBe('DATA_NOT_FOUND');
		});

		it('should return 404 if metode does not exist', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${nonExistentId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ biaya: '40000.00' }) }
			);

			expect(res.status).toBe(404);
		});

		it('should return 400 when updating metode with mixed status and other fields', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{
					method: 'PATCH',
					headers: adminHeader,
					body: JSON.stringify({ namaMetode: 'Metode Campur', status: STATUS.INACTIVE })
				}
			);

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status tidak boleh digabung');
		});

		it('should return 422 when attempting to modify content of a locked metode', async () => {
			// Lock metode
			await app.request(`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});

			const res = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{
					method: 'PATCH',
					headers: adminHeader,
					body: JSON.stringify({ namaMetode: 'Gagal Update Locked Metode' })
				}
			);

			expect(res.status).toBe(422);

			// Revert to ACTIVE
			await app.request(`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		});

		it('should return 200 when updating metode', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{
					method: 'PATCH',
					headers: adminHeader,
					body: JSON.stringify({ namaMetode: 'SNI 06-6989.11-2004 Rev 1', biaya: '40000.00' })
				}
			);

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.namaMetode).toBe('SNI 06-6989.11-2004 Rev 1');
			expect(data.biaya).toBe('40000.00');
		});
	});

	describe('DELETE /layanan/lab/parameter/:id/metode/:metodeId', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{ method: 'DELETE' }
			);

			expect(res.status).toBe(401);
		});

		it('should return 404 if trying to delete with wrong parameterId', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${secondaryParameterId}/metode/${createdMetodeId}`,
				{ method: 'DELETE', headers: adminHeader }
			);

			expect(res.status).toBe(404);
			const data = (await res.json()) as any;
			expect(data.errorCode).toBe('DATA_NOT_FOUND');
		});

		it('should return 422 when attempting to delete a locked metode', async () => {
			// Lock metode
			await app.request(`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});

			const delRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{ method: 'DELETE', headers: adminHeader }
			);

			expect(delRes.status).toBe(422);
			const err = (await delRes.json()) as any;
			expect(err.errorCode).toBe('METODE_LOCKED');

			// Unlock
			await app.request(`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		});

		it('should return 200 when deleting metode successfully', async () => {
			const res = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{ method: 'DELETE', headers: adminHeader }
			);

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });
		});
	});

	describe('POST /layanan/lab/parameter with nested metode and bakuMutu', () => {
		it('should create parameter with optional initial metode and bakuMutu in a single transaction', async () => {
			const res = await app.request('/layanan/lab/parameter', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					namaParameter: 'BOD Nested Test',
					kelompok: 'kimia_organik',
					satuan: 'mg/L',
					urutan: 99,
					metode: {
						namaMetode: 'SNI 6989.72:2009',
						biaya: '75000.00',
						dasarHukumBiaya: 'Perda No. 1/2024',
						keterangan: 'Inkubasi 5 hari'
					},
					bakuMutu: {
						nomorRegulasi: 'PP 22/2021 Kelas II',
						bakuMutu: '3',
						jenisRumus: 'linear',
						keterangan: 'Maksimum 3 mg/L'
					}
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data.namaParameter).toBe('BOD Nested Test');
			expect(Array.isArray(data.metode)).toBe(true);
			expect(data.metode.length).toBe(1);
			expect(data.metode[0].namaMetode).toBe('SNI 6989.72:2009');
			expect(Array.isArray(data.bakuMutu)).toBe(true);
			expect(data.bakuMutu.length).toBe(1);
			expect(data.bakuMutu[0].bakuMutu).toBe('3');
			expect(data.bakuMutu[0].jenisRumus).toBe('linear');

			// Cleanup created child rows and parameter
			await app.request(`/layanan/lab/parameter/${data.id}/metode/${data.metode[0].id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			await app.request(`/layanan/lab/parameter/${data.id}/baku-mutu/${data.bakuMutu[0].id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			await app.request(`/layanan/lab/parameter/${data.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should return 400 when nested bakuMutu fails validation', async () => {
			const res = await app.request('/layanan/lab/parameter', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					namaParameter: 'Param Rollback Test',
					kelompok: 'fisika',
					satuan: 'mg/L',
					bakuMutu: { bakuMutu: 'bukan-angka', jenisRumus: 'linear' }
				})
			});
			expect(res.status).toBe(400);
		});
	});

	describe('Baku Mutu nested endpoints (/layanan/lab/parameter/:id/baku-mutu)', () => {
		let createdBakuMutuId: string;

		it('should reject POST /baku-mutu with invalid payloads or missing parameter', async () => {
			// 403 for user role
			const forbiddenRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu`,
				{
					method: 'POST',
					headers: userHeader,
					body: JSON.stringify({ bakuMutu: '3', jenisRumus: 'linear' })
				}
			);
			expect(forbiddenRes.status).toBe(403);

			// 404 parameter not found
			const notFoundRes = await app.request(`/layanan/lab/parameter/${nonExistentId}/baku-mutu`, {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ bakuMutu: '3', jenisRumus: 'linear' })
			});
			expect(notFoundRes.status).toBe(404);

			// 400 empty bakuMutu for none
			const emptyNoneRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu`,
				{
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu: '   ', jenisRumus: 'none' })
				}
			);
			expect(emptyNoneRes.status).toBe(400);

			// 400 non-numeric bakuMutu for linear / do
			const invalidLinearRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu`,
				{
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu: 'tidak-valid', jenisRumus: 'linear' })
				}
			);
			expect(invalidLinearRes.status).toBe(400);

			const invalidDoRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu`,
				{
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu: 'abc', jenisRumus: 'do' })
				}
			);
			expect(invalidDoRes.status).toBe(400);

			// 400 min > max for numeric range
			const invalidRangeRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu`,
				{
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu: '9 - 6', jenisRumus: 'range' })
				}
			);
			expect(invalidRangeRes.status).toBe(400);
		});

		it('should create baku mutu with range, plain string range, do, and none', async () => {
			const resRange = await app.request(`/layanan/lab/parameter/${createdParameterId}/baku-mutu`, {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					nomorRegulasi: 'PP 22/2021',
					bakuMutu: '6.0 - 9.0',
					jenisRumus: 'range',
					keterangan: 'Rentang pH'
				})
			});
			expect(resRange.status).toBe(201);
			const rangeData = (await resRange.json()) as any;
			createdBakuMutuId = rangeData.id;
			expect(rangeData.bakuMutu).toBe('6.0 - 9.0');
			expect(rangeData.jenisRumus).toBe('range');

			// "-" on range should also succeed
			const resDashRange = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu`,
				{
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu: '-', jenisRumus: 'range' })
				}
			);
			expect(resDashRange.status).toBe(201);
			const dashData = (await resDashRange.json()) as any;
			await app.request(`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${dashData.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			// Non-range free text on range should return 400
			const resInvalidRangeText = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu`,
				{
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu: 'Deviasi 3 dari suhu alami', jenisRumus: 'range' })
				}
			);
			expect(resInvalidRangeText.status).toBe(400);

			// Free text on none should succeed
			const resNone = await app.request(`/layanan/lab/parameter/${createdParameterId}/baku-mutu`, {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ bakuMutu: 'Tidak berbau', jenisRumus: 'none' })
			});
			expect(resNone.status).toBe(201);
			const noneData = (await resNone.json()) as any;
			await app.request(`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${noneData.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should create baku mutu with linear rumus across various number formats', async () => {
			const validFormats = [
				'10.000,5', // ID format: dot thousands + comma decimal
				'10,000.5', // US format: comma thousands + dot decimal
				'1,000,000', // Multiple commas as thousands separator
				'10,5', // Single comma as decimal separator
				'1.000.000', // Multiple dots as thousands separator
				'10.000' // Single dot with 3 digits as thousands separator
			];

			for (const bakuMutu of validFormats) {
				const res = await app.request(`/layanan/lab/parameter/${createdParameterId}/baku-mutu`, {
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu, jenisRumus: 'linear' })
				});
				expect(res.status).toBe(201);
				const data = (await res.json()) as any;
				expect(data.bakuMutu).toBe(bakuMutu);

				await app.request(`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${data.id}`, {
					method: 'DELETE',
					headers: adminHeader
				});
			}
		});

		it('should update baku mutu and enforce relation, validation, and lock checks', async () => {
			// Wrong parameterId -> 400 INVALID_RELATION
			const mismatchRes = await app.request(
				`/layanan/lab/parameter/${secondaryParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ keterangan: 'Wrong parent' }) }
			);
			expect(mismatchRes.status).toBe(404);

			// Status mixed with content -> 400
			const mixRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{
					method: 'PATCH',
					headers: adminHeader,
					body: JSON.stringify({ status: STATUS.ACTIVE, keterangan: 'Invalid mix' })
				}
			);
			expect(mixRes.status).toBe(400);

			// Empty bakuMutu without jenisRumus -> 400
			const emptyBmRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ bakuMutu: '   ' }) }
			);
			expect(emptyBmRes.status).toBe(400);

			// Switch jenisRumus to linear while existing bakuMutu is '6.0 - 9.0' (non-numeric) -> 400
			const incompatibleRumusRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ jenisRumus: 'linear' }) }
			);
			expect(incompatibleRumusRes.status).toBe(400);

			// Update bakuMutu only with incompatible format for existing 'range' -> 400 INVALID_BAKU_MUTU
			const incompatibleBmRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ bakuMutu: 'bukan-range' }) }
			);
			expect(incompatibleBmRes.status).toBe(400);
			const incompatibleBmErr = (await incompatibleBmRes.json()) as any;
			expect(incompatibleBmErr.errorCode).toBe('INVALID_BAKU_MUTU');

			// Update bakuMutu only with valid range format -> 200
			const compatibleBmRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ bakuMutu: '6.5 - 8.5' }) }
			);
			expect(compatibleBmRes.status).toBe(200);

			// Invalid biaya format on metode update -> 400
			const invalidBiayaRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/metode/${createdMetodeId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ biaya: 'abc' }) }
			);
			expect(invalidBiayaRes.status).toBe(400);

			// Valid partial update
			const patchRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{
					method: 'PATCH',
					headers: adminHeader,
					body: JSON.stringify({ bakuMutu: '4.0', jenisRumus: 'do' })
				}
			);
			expect(patchRes.status).toBe(200);
			const updated = (await patchRes.json()) as any;
			expect(updated.bakuMutu).toBe('4.0');
			expect(updated.jenisRumus).toBe('do');
		});

		it('should enforce lock on PATCH/DELETE baku mutu and allow delete after unlock', async () => {
			// Lock baku mutu
			await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ status: STATUS.LOCKED }) }
			);

			// Update locked -> 422
			const lockedPatchRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ keterangan: 'Should fail' }) }
			);
			expect(lockedPatchRes.status).toBe(422);

			// Delete locked -> 422 BAKU_MUTU_LOCKED
			const lockedDelRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'DELETE', headers: adminHeader }
			);
			expect(lockedDelRes.status).toBe(422);
			const err = (await lockedDelRes.json()) as any;
			expect(err.errorCode).toBe('BAKU_MUTU_LOCKED');

			// Wrong parameter on DELETE -> 404
			const mismatchDelRes = await app.request(
				`/layanan/lab/parameter/${secondaryParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'DELETE', headers: adminHeader }
			);
			expect(mismatchDelRes.status).toBe(404);

			// Updating bakuMutu without jenisRumus when locked should return 422 BAKU_MUTU_LOCKED
			const lockedUpdateRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ bakuMutu: '6.5 - 8.5' }) }
			);
			expect(lockedUpdateRes.status).toBe(422);
			const lockedErr = (await lockedUpdateRes.json()) as any;
			expect(lockedErr.errorCode).toBe('BAKU_MUTU_LOCKED');

			// Unlock and delete cleanly
			await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'PATCH', headers: adminHeader, body: JSON.stringify({ status: STATUS.ACTIVE }) }
			);
			const delRes = await app.request(
				`/layanan/lab/parameter/${createdParameterId}/baku-mutu/${createdBakuMutuId}`,
				{ method: 'DELETE', headers: adminHeader }
			);
			expect(delRes.status).toBe(200);
			expect(await delRes.json()).toEqual({ deleted: true });
		});
	});

	describe('DELETE /layanan/lab/parameter/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'DELETE'
			});

			expect(res.status).toBe(401);
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/parameter/${nonExistentId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 422 when deleting a locked parameter', async () => {
			// Lock secondaryParameterId
			await app.request(`/layanan/lab/parameter/${secondaryParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});

			const delRes = await app.request(`/layanan/lab/parameter/${secondaryParameterId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(delRes.status).toBe(422);
			const err = (await delRes.json()) as any;
			expect(err.errorCode).toBe('PARAMETER_LOCKED');

			// Unlock and cleanup
			await app.request(`/layanan/lab/parameter/${secondaryParameterId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
			await app.request(`/layanan/lab/parameter/${secondaryParameterId}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should return 200 when deleting parameter', async () => {
			const res = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			const getRes = await app.request(`/layanan/lab/parameter/${createdParameterId}`, {
				method: 'GET',
				headers: adminHeader
			});
			expect(getRes.status).toBe(404);
		});

		it('should filter parameters list by status', async () => {
			const res = await app.request('/layanan/lab/parameter?status=1', {
				method: 'GET',
				headers: adminHeader
			});
			expect(res.status).toBe(200);
		});
	});
});
