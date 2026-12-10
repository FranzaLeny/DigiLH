import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import {
	rkaGiat,
	rkaGiatCapaian,
	rkaGiatHasil,
	rkaGiatOutput
} from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaSkpd, rkaSkpdKepala } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import {
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLokasi,
	rkaSubGiatOutput as rkaSubGiatOutputSchema,
	rkaSubGiatTag
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinci } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';
import { rkaSubGiatRinciKel } from '@modules/perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.schema';
import { rkaSubGiatRinciKet } from '@modules/perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.schema';
import { sumberDana } from '@modules/perencanaan/sumber-dana/sumber-dana.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { tapd, tapdAnggota } from '@modules/perencanaan/tapd/tapd.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getSignedAdminUser } from '../../helpers/auth-helper';
import { TAHUN_RKA_LAPORAN_SUB_GIAT } from '../../helpers/tahun';

const TAHUN = TAHUN_RKA_LAPORAN_SUB_GIAT;
let authHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let testJadwalMurniId = '';
let testJadwalPerubahanId = '';
let testRkaGiatMurniId = '';
let testRkaGiatPerubahanId = '';
let testRkaSubGiatMurniId = '';
let testRkaSubGiatPerubahanId = '';
let testSumberDanaId = '';
let testAkunRecordId = '';
let testRinciKelId = '';
let testRinciKetId = '';
let testSubGiatDanaPerubahanId = '';
const testSkpdId = '00000000-0000-7000-8000-000000000011';
const testRkaSkpdMurniId = '00000000-0000-7000-8000-000000000011';
const testRkaSkpdPerubahanId = '00000000-0000-7000-8000-000000000012';

const AKUN_NAMES: Record<string, string> = {
	'5': 'BELANJA',
	'5.1': 'BELANJA OPERASI',
	'5.1.01': 'BELANJA PEGAWAI',
	'5.1.01.01': 'BELANJA PEGAWAI ASN',
	'5.1.01.01.0001': 'Gaji dan Tunjangan ASN',
	'5.1.01.01.0001.0001': 'Akun Belanja Laporan'
};

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;

	const seedAkunWithParents = async (kode: string, name: string) => {
		const parts = kode.split('.');
		const dataAkun = parts.map((_, idx) => {
			const currentCode = parts.slice(0, idx + 1).join('.');
			const currentName =
				idx === parts.length - 1 ? name : AKUN_NAMES[currentCode] || `Parent Akun ${currentCode}`;
			return {
				kodeAkun: currentCode,
				namaAkun: currentName,
				level: idx + 1,
				parentId: null,
				createdBy: adminUserId,
				updatedBy: adminUserId
			};
		});
		const seeded = await db.insert(akun).values(dataAkun).returning({ id: akun.id });
		return seeded.at(-1)!;
	};

	// Seed SKPD
	await db
		.insert(skpd)
		.values({
			id: testSkpdId,
			kode: 'X.XX',
			nama: 'SKPD Laporan',
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning()
		.onConflictDoNothing();

	// Seed tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Test Tahapan Laporan',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;

	// Seed jadwal murni
	const [jadwalMurni] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan RKA Murni Laporan',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.LOCKED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalMurniId = jadwalMurni.id;

	// Seed jadwal perubahan
	const [jadwalPerubahan] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 1,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Perubahan RKA Laporan',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalPerubahanId = jadwalPerubahan.id;

	// Seed TAPD & TAPD Anggota
	const [seededTapd] = await db
		.insert(tapd)
		.values({
			nama: 'TAPD Test Laporan',
			status: 1,
			isDefault: 1,
			tahun: TAHUN,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	await db
		.insert(tapdAnggota)
		.values([
			{
				tapdId: seededTapd.id,
				nip: '198501012005011002',
				nama: 'Drs. Custom TAPD, M.Si.',
				jabatan: 'Ketua TAPD Custom'
			}
		]);

	// Seed RKA SKPD
	await db
		.insert(rkaSkpd)
		.values([
			{
				id: testRkaSkpdMurniId,
				tahun: TAHUN,
				daerahId: '00000000-0000-7000-8000-000000000001',
				skpdId: testSkpdId,
				unitId: testSkpdId,
				tapdId: seededTapd.id,
				batasanPagu: 10000000,
				paguMurni: 10000000,
				pagu: 10000000,
				jadwalId: testJadwalMurniId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			},
			{
				id: testRkaSkpdPerubahanId,
				tahun: TAHUN,
				daerahId: '00000000-0000-7000-8000-000000000001',
				skpdId: testSkpdId,
				unitId: testSkpdId,
				batasanPagu: 15000000,
				paguMurni: 10000000,
				pagu: 15000000,
				jadwalId: testJadwalPerubahanId,
				jadwalMurniId: testJadwalMurniId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			}
		])
		.onConflictDoNothing();

	// Seed RKA SKPD Kepala for testRkaSkpdMurniId
	await db
		.insert(rkaSkpdKepala)
		.values({
			rkaSkpdId: testRkaSkpdMurniId,
			skpdId: testSkpdId,
			namaKepalaSkpd: 'Dr. Custom Kepala SKPD, M.Si.',
			nipKepalaSkpd: '198001012005011001',
			jabatanKepalaSkpd: 'Kepala SKPD Custom Test',
			pangkatKepalaSkpd: 'Pembina Utama'
		});

	// Seed giat murni
	const [giatMurni] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 201,
			giatId: '00000000-0000-7000-8000-000000000001',
			kodeBl: '5.1.01.01',
			sasaran: 'Sasaran Laporan Murni',
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaGiatMurniId = giatMurni.id;

	// Seed giat perubahan
	const [giatPerubahan] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 202,
			giatId: '00000000-0000-7000-8000-000000000002',
			kodeBl: '5.1.01.02',
			sasaran: 'Sasaran Laporan Perubahan',
			jadwalId: testJadwalPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaGiatPerubahanId = giatPerubahan.id;

	// Seed sub-giat murni
	const [subGiatMurni] = await db
		.insert(rkaSubGiat)
		.values({
			daerahId: '00000000-0000-7000-8000-000000000001',
			bidurId: '00000000-0000-7000-8000-000000000001',
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdMurniId,
			subSkpdId: '00000000-0000-7000-8000-000000000001',
			programId: '00000000-0000-7000-8000-000000000001',
			giatId: '00000000-0000-7000-8000-000000000001',
			subGiatId: '00000000-0000-7000-8000-000000000001',
			rkaGiatId: testRkaGiatMurniId,
			jadwalId: testJadwalMurniId,
			waktuAwal: 1,
			waktuAkhir: 12,
			kodeUrusan: 'X',
			namaUrusan: 'Urusan Laporan',
			kodeBidur: 'X',
			namaBidur: 'Bidang Urusan Laporan',
			kodeSkpd: 'X.XX',
			namaSkpd: 'SKPD Laporan',
			kodeProgram: 'X.XX.XX',
			namaProgram: 'Program Laporan',
			kodeGiat: 'X.XX.XX.X.XX',
			namaGiat: 'Kegiatan Laporan',
			kodeSubGiat: 'X.XX.XX.X.XX.XXXX',
			namaSubGiat: 'Sub Kegiatan Laporan Murni',
			kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X',
			pagu: 10000000,
			paguMurni: 10000000,
			paguIndikatif: 10000000,
			paguNDepan: 0,
			paguNLalu: 0,
			paguN2Depan: 0,
			paguN2Lalu: 0,
			rkpdMurni: 0,
			rkpdPak: 0,
			kuaMurni: 0,
			kuaPak: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaSubGiatMurniId = subGiatMurni.id;

	// Seed sub-giat perubahan
	const [subGiatPerubahan] = await db
		.insert(rkaSubGiat)
		.values({
			daerahId: '00000000-0000-7000-8000-000000000001',
			bidurId: '00000000-0000-7000-8000-000000000001',
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdPerubahanId,
			rkaSkpdMurniId: testRkaSkpdMurniId,
			subSkpdId: '00000000-0000-7000-8000-000000000001',
			programId: '00000000-0000-7000-8000-000000000001',
			giatId: '00000000-0000-7000-8000-000000000002',
			subGiatId: '00000000-0000-7000-8000-000000000001',
			rkaGiatId: testRkaGiatPerubahanId,
			rkaGiatMurniId: testRkaGiatMurniId,
			rkaSubGiatMurniId: testRkaSubGiatMurniId,
			jadwalId: testJadwalPerubahanId,
			jadwalMurniId: testJadwalMurniId,
			waktuAwal: 1,
			waktuAkhir: 12,
			kodeUrusan: 'X',
			namaUrusan: 'Urusan Laporan',
			kodeBidur: 'X',
			namaBidur: 'Bidang Urusan Laporan',
			kodeSkpd: 'X.XX',
			namaSkpd: 'SKPD Laporan',
			kodeProgram: 'X.XX.XX',
			namaProgram: 'Program Laporan',
			kodeGiat: 'X.XX.XX.X.XX',
			namaGiat: 'Kegiatan Laporan',
			kodeSubGiat: 'X.XX.XX.X.XX.XXXX',
			namaSubGiat: 'Sub Kegiatan Laporan Perubahan',
			kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X',
			pagu: 15000000,
			paguMurni: 10000000,
			paguIndikatif: 15000000,
			paguNDepan: 0,
			paguNLalu: 0,
			paguN2Depan: 0,
			paguN2Lalu: 0,
			rkpdMurni: 0,
			rkpdPak: 0,
			kuaMurni: 0,
			kuaPak: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaSubGiatPerubahanId = subGiatPerubahan.id;

	// Seed Sumber Dana
	const [sd] = await db
		.insert(sumberDana)
		.values({
			kodeDana: '5.1.1.1',
			namaDana: 'Sumber Dana Laporan',
			level: 1,
			status: 1,
			setInput: 1,
			setKabKota: 1,
			setProv: 0,
			sipdId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSumberDanaId = sd.id;

	// Seed RKA Sub Giat Dana
	const [subGiatDana] = await db
		.insert(rkaSubGiatDana)
		.values({
			pagu: 5000000,
			nama: 'Sumber Dana Laporan',
			kode: '5.1.1.1',
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			sumberDanaId: testSumberDanaId,
			sipdId: 10,
			sipdSumberDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed RKA Sub Giat Dana Murni (for different sub-giat)
	const [subGiatDanaMurni] = await db
		.insert(rkaSubGiatDana)
		.values({
			pagu: 5000000,
			nama: 'Sumber Dana Laporan Murni',
			kode: '5.1.1.1',
			rkaSubGiatId: testRkaSubGiatMurniId,
			sumberDanaId: testSumberDanaId,
			sipdId: 10,
			sipdSumberDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed RKA Sub Giat Dana Murni 2 to trigger sorting via API
	await db
		.insert(rkaSubGiatDana)
		.values({
			pagu: 5000000,
			nama: 'Sumber Dana Laporan Murni 2',
			kode: '5.1.1.2',
			rkaSubGiatId: testRkaSubGiatMurniId,
			sumberDanaId: testSumberDanaId,
			sipdId: 20,
			sipdSumberDanaId: 20,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RKA Sub Giat Lokasi
	await db
		.insert(rkaSubGiatLokasi)
		.values({
			namaKabKota: 'Kab Laporan',
			namaCamat: 'Kec Laporan',
			namaLurah: 'Kel Laporan',
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RKA Sub Giat Output
	await db
		.insert(rkaSubGiatOutputSchema)
		.values({
			tolakUkur: 'Tolak Ukur Sub Giat',
			target: '10',
			satuan: 'Dokumen',
			targetTeks: '10 Dokumen',
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RKA Sub Giat Tag
	await db.insert(rkaSubGiatTag).values([
		{
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			tag: 'Tag Laporan',
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			rkaSubGiatId: testRkaSubGiatMurniId,
			tag: 'Tag Laporan Murni',
			createdBy: adminUserId,
			updatedBy: adminUserId
		}
	]);

	// Seed RKA Giat Capaian, Hasil, dan Output
	await db
		.insert(rkaGiatCapaian)
		.values({
			tolakUkur: 'Capaian Capaian',
			target: '100',
			satuan: '%',
			targetTeks: '100%',
			rkaGiatId: testRkaGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	await db
		.insert(rkaGiatHasil)
		.values({
			tolakUkur: 'Hasil Hasil',
			target: 1,
			satuan: 'Laporan',
			targetTeks: '1 Laporan',
			rkaGiatId: testRkaGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	await db
		.insert(rkaGiatOutput)
		.values({
			tolakUkur: 'Output Output',
			target: '1',
			satuan: 'Dokumen',
			targetTeks: '1 Dokumen',
			rkaGiatId: testRkaGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed Akun & Parents
	const akunRecord = await seedAkunWithParents('5.1.01.01.0001.0001', 'Akun Belanja Laporan');
	testAkunRecordId = akunRecord.id;

	// Seed Rinci Kelompok 1
	const [rinciKel] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Belanja Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			sipdDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRinciKelId = rinciKel.id;

	// Seed Rinci Kelompok 2
	const [rinciKel2] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Belanja Laporan 2',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			sipdDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed Rinci Keterangan 1
	const [rinciKet] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Belanja Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRinciKetId = rinciKet.id;
	testSubGiatDanaPerubahanId = subGiatDana.id;

	// Seed Rinci Keterangan 2
	const [rinciKet2] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Belanja Laporan 2',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed RkaSubGiatRinci 1 (Kelompok 1, Keterangan 1, matchDanaId match)
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000001',
			namaStandarHarga: 'PNS Standard 1',
			koefisien: '1 Orang x 15 Bulan',
			koefisienMurni: '1 Orang x 12 Bulan',
			spek: 'PNS',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 15,
			volume: 15,
			volumeMurni: 12,
			hargaSatuan: 1000000,
			hargaSatuanMurni: 1000000,
			totalHarga: 15000000,
			totalHargaMurni: 12000000,
			pajak: 0.1,
			pajakMurni: 0,
			akunId: akunRecord.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet.id,
			rkaSubGiatDanaId: subGiatDana.id,
			sipdDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RkaSubGiatRinci 2 (Kelompok 1, Keterangan 2, to trigger Keterangan sorting comparator)
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000002',
			namaStandarHarga: 'PNS Standard 2',
			koefisien: '1 Orang x 5 Bulan',
			koefisienMurni: '1 Orang x 5 Bulan',
			spek: 'PNS 2',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 5,
			volume: 5,
			volumeMurni: 5,
			hargaSatuan: 500000,
			totalHarga: 2500000,
			totalHargaMurni: 2500000,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunRecord.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet2.id,
			rkaSubGiatDanaId: subGiatDana.id,
			sipdDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RkaSubGiatRinci 3 (Kelompok 2, Keterangan 2, sipdDanaId fallback match)
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000003',
			namaStandarHarga: 'PNS Standard 3',
			koefisien: '1 Orang x 10 Bulan',
			koefisienMurni: '1 Orang x 10 Bulan',
			spek: 'PNS 3',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 10,
			volume: 10,
			volumeMurni: 10,
			hargaSatuan: 2000000,
			totalHarga: 20000000,
			totalHargaMurni: null,
			pajak: null,
			pajakMurni: null,
			akunId: akunRecord.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel2.id,
			keteranganId: rinciKet2.id,
			rkaSubGiatDanaId: subGiatDanaMurni.id,
			sipdDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RkaSubGiatRinci 4 (Kelompok 2, Keterangan 2, to trigger Item sorting comparator)
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000004',
			namaStandarHarga: 'PNS Standard 4',
			koefisien: '1 Orang x 8 Bulan',
			koefisienMurni: '1 Orang x 8 Bulan',
			spek: 'PNS 4',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 8,
			volume: 8,
			volumeMurni: 8,
			hargaSatuan: 1500000,
			totalHarga: 12000000,
			totalHargaMurni: 12000000,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunRecord.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel2.id,
			keteranganId: rinciKet2.id,
			rkaSubGiatDanaId: subGiatDana.id,
			sipdDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed Rinci Kelompok for Murni
	const [rinciKelMurni] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Belanja Laporan Murni',
			rkaSubGiatAktifId: testRkaSubGiatMurniId,
			sipdDanaId: 10,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed Rinci Keterangan for Murni
	const [rinciKetMurni] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Belanja Laporan Murni',
			rkaSubGiatAktifId: testRkaSubGiatMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed RkaSubGiatRinci 1 for Murni
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000001',
			namaStandarHarga: 'PNS Standard Murni 1',
			koefisien: '1 Orang x 12 Bulan',
			spek: 'PNS',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 12,
			volume: 12,
			hargaSatuan: 1000000,
			totalHarga: 12000000,
			totalHargaMurni: 0,
			pajak: 0,
			akunId: akunRecord.id,
			rkaSubGiatId: testRkaSubGiatMurniId,
			kelompokId: rinciKelMurni.id,
			keteranganId: rinciKetMurni.id,
			rkaSubGiatDanaId: subGiatDanaMurni.id,
			sipdDanaId: 10,
			sipdId: 100,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RkaSubGiatRinci 2 for Murni
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000002',
			namaStandarHarga: 'PNS Standard Murni 2',
			koefisien: '1 Orang x 12 Bulan',
			spek: 'PNS 2',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 12,
			volume: 12,
			hargaSatuan: 1000000,
			totalHarga: 12000000,
			totalHargaMurni: 0,
			pajak: 0,
			akunId: akunRecord.id,
			rkaSubGiatId: testRkaSubGiatMurniId,
			kelompokId: rinciKelMurni.id,
			keteranganId: rinciKetMurni.id,
			rkaSubGiatDanaId: subGiatDanaMurni.id,
			sipdDanaId: 10,
			sipdId: 90,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});
});

describe('GET /perencanaan/rka/laporan/belanja-sub-kegiatan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/laporan/belanja-sub-kegiatan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 400 when missing required parameters', async () => {
		const res = await app.request('/perencanaan/rka/laporan/belanja-sub-kegiatan', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(400);
	});

	it('should successfully get laporan by rkaSubGiatId (murni schedule)', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${testRkaSubGiatMurniId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.subKegiatanList)).toBe(true);
		expect(data.subKegiatanList[0]).toHaveProperty('rincian');
		expect(data.subKegiatanList[0]).toHaveProperty('dana');
		expect(data.subKegiatanList[0]).toHaveProperty('lokasi');
	});

	it('should successfully get laporan by multiple rkaSubGiatId (array format)', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${testRkaSubGiatMurniId}&rkaSubGiatId=${testRkaSubGiatPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.subKegiatanList)).toBe(true);
		expect(data.subKegiatanList.length).toBe(2);

		const ids = data.subKegiatanList.map((item: any) => item.id);
		expect(ids).toContain(testRkaSubGiatMurniId);
		expect(ids).toContain(testRkaSubGiatPerubahanId);
	});

	it('should successfully get laporan by rkaSubGiatId (perubahan schedule with details)', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${testRkaSubGiatPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.subKegiatanList)).toBe(true);
		expect(data.subKegiatanList.length).toBeGreaterThan(0);
		const row = data.subKegiatanList[0];
		expect(row.rincian.length).toBeGreaterThan(0);

		// Verify parent accounts structure in rincian
		const rincian5 = row.rincian.find((r: any) => r.kode === '5');
		expect(rincian5).toBeDefined();
		expect(rincian5.uraian).toBe('BELANJA');
		expect(rincian5.group).toBe(1);

		const rincian51 = row.rincian.find((r: any) => r.kode === '5.1');
		expect(rincian51).toBeDefined();
		expect(rincian51.uraian).toBe('BELANJA OPERASI');
		expect(rincian51.group).toBe(2);

		const rincian5101 = row.rincian.find((r: any) => r.kode === '5.1.01');
		expect(rincian5101).toBeDefined();
		expect(rincian5101.uraian).toBe('BELANJA PEGAWAI');
		expect(rincian5101.group).toBe(3);

		const rincianLeaf = row.rincian.find((r: any) => r.kode === '5.1.01.01.0001.0001');
		expect(rincianLeaf).toBeDefined();
		expect(rincianLeaf.uraian).toBe('Akun Belanja Laporan');
		expect(rincianLeaf.group).toBe(6);

		expect(row.dana.length).toBeGreaterThan(0);
		expect(row.lokasi.length).toBeGreaterThan(0);
		expect(row.output.length).toBeGreaterThan(0);
		expect(row.tag.length).toBeGreaterThan(0);
		expect(row.capaian.length).toBeGreaterThan(0);
		expect(row.hasil.length).toBeGreaterThan(0);
		expect(row.outputGiat.length).toBeGreaterThan(0);
	});

	it('should successfully get laporan by rkaSubGiatId with withZeroData=false', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${testRkaSubGiatPerubahanId}&withZeroData=false`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.subKegiatanList)).toBe(true);
	});

	it('should successfully get laporan by rkaSkpdId', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSkpdId=${testRkaSkpdPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.subKegiatanList)).toBe(true);
	});

	it('should successfully get laporan by skpdId & jadwalId', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?skpdId=${testSkpdId}&jadwalId=${testJadwalPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.subKegiatanList)).toBe(true);
	});

	it('should return 404/error for non-existent rkaSubGiatId', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000999';
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${fakeId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(404);
	});

	it('should return 404 when sub-kegiatan list is empty', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?skpdId=01900000-0000-7000-8000-000000000999&jadwalId=${testJadwalPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(404);
	});

	it('should return custom seeded kepalaSkpd and anggotaTapd when available in database', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${testRkaSubGiatMurniId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.kepalaSkpd.nama).toBe('Dr. Custom Kepala SKPD, M.Si.');
		expect(data.kepalaSkpd.jabatan).toBe('Kepala SKPD Custom Test');
		expect(data.kepalaSkpd.nip).toBe('198001012005011001');
		expect(data.kepalaSkpd.pangkat).toBe('Pembina Utama');
		expect(data.anggotaTapd[0].nama).toBe('Drs. Custom TAPD, M.Si.');
	});

	it('should fallback to default kepalaSkpd and anggotaTapd when not available in database', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${testRkaSubGiatPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.kepalaSkpd.nama).toBe('Christianus Rimbaraya, S.E., M.M.');
		expect(data.anggotaTapd[0].nama).toBe('Sahali, S.T., M.M.');
	});

	it('should fallback to item.akunNama when akun hierarchy parent is not found in database', async () => {
		const [orphanRinci] = await db
			.insert(rkaSubGiatRinci)
			.values({
				jenisBl: 'BTL-GAJI',
				kodeAkun: '9.9.99.99.99.9999',
				standarHargaId: '00000000-0000-7000-8000-000000000001',
				namaStandarHarga: 'Orphan Standard',
				koefisien: '1 Unit',
				koefisienMurni: '1 Unit',
				sat1: 'Unit',
				vol1: 1,
				volume: 1,
				volumeMurni: 1,
				hargaSatuan: 500000,
				totalHarga: 500000,
				totalHargaMurni: 500000,
				pajak: 0,
				pajakMurni: 0,
				akunId: testAkunRecordId,
				rkaSubGiatId: testRkaSubGiatPerubahanId,
				kelompokId: testRinciKelId,
				keteranganId: testRinciKetId,
				rkaSubGiatDanaId: testSubGiatDanaPerubahanId,
				sipdDanaId: 10,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		try {
			const res = await app.request(
				`/perencanaan/rka/laporan/belanja-sub-kegiatan?rkaSubGiatId=${testRkaSubGiatPerubahanId}`,
				{ method: 'GET', headers: authHeader }
			);
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(Array.isArray(data.subKegiatanList)).toBe(true);
		} finally {
			await db.delete(rkaSubGiatRinci).where(eq(rkaSubGiatRinci.id, orphanRinci.id));
		}
	});
});
