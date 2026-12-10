import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaSkpd, rkaSkpdKepala } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import {
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLokasi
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
import { TAHUN_RKA_BL_SKPD } from '../../helpers/tahun';

const TAHUN = TAHUN_RKA_BL_SKPD;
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
const testSkpdId = '00000000-0000-7000-8000-000000000005';
const testRkaSkpdMurniId = '00000000-0000-7000-8000-000000000005';
const testRkaSkpdPerubahanId = '00000000-0000-7000-8000-000000000006';
const testRkaSkpdEmptyId = '00000000-0000-7000-8000-000000000095';

const AKUN_NAMES: Record<string, string> = {
	'5': 'BELANJA',
	'5.1': 'BELANJA OPERASI',
	'5.1.01': 'BELANJA PEGAWAI',
	'5.1.01.01': 'BELANJA PEGAWAI ASN',
	'5.1.01.01.0001': 'Gaji dan Tunjangan ASN',
	'5.1.01.01.0001.0001': 'Akun Belanja Laporan',
	'5.2': 'BELANJA MODAL',
	'5.2.02': 'Belanja Modal Alat',
	'5.2.02.01': 'Belanja Modal Alat Mobil',
	'5.2.02.01.0001': 'Belanja Modal Kendaraan',
	'5.2.02.01.0001.0001': 'Akun Modal Laporan',
	'5.3': 'BELANJA TIDAK TERDUGA',
	'5.3.01': 'Belanja BTT',
	'5.3.01.01': 'Belanja BTT Rincian',
	'5.3.01.01.0001': 'BTT Laporan',
	'5.3.01.01.0001.0001': 'Akun BTT Laporan',
	'5.4': 'BELANJA TRANSFER',
	'5.4.01': 'Belanja Transfer Rincian',
	'5.4.01.01': 'Transfer Laporan',
	'5.4.01.01.0001': 'Akun Transfer Laporan',
	'5.4.01.01.0001.0001': 'Akun Transfer Detail'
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
			nama: 'TAPD Test Laporan BL SKPD',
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
	await db.insert(rkaSkpd).values([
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
			batasanPagu: 25000000,
			paguMurni: 10000000,
			pagu: 25000000,
			jadwalId: testJadwalPerubahanId,
			jadwalMurniId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			id: testRkaSkpdEmptyId,
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			skpdId: testSkpdId,
			unitId: testSkpdId,
			batasanPagu: 0,
			paguMurni: 0,
			pagu: 0,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		}
	]);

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
			kodeUrusan: '2',
			namaUrusan: 'Urusan Laporan',
			kodeBidur: '2.11',
			namaBidur: 'Bidang Urusan Laporan',
			kodeSkpd: '2.11.0.00.0.00.01.0000',
			namaSkpd: 'SKPD Laporan',
			kodeProgram: '2.11.01',
			namaProgram: 'Program Laporan',
			kodeGiat: '2.11.01.2.01',
			namaGiat: 'Kegiatan Laporan',
			kodeSubGiat: '2.11.01.2.01.0001',
			namaSubGiat: 'Sub Kegiatan Laporan Murni',
			kodeSbl: '2.11.01.2.01.0001.1.1.1.1',
			pagu: 10000000,
			paguMurni: 10000000,
			paguIndikatif: 10000000,
			paguNDepan: 12000000,
			paguNLalu: 8000000,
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

	// Seed mismatched sub-giat for code coverage (lines 24/25 and 31/32 fallbacks)
	await db.insert(rkaSubGiat).values({
		daerahId: '00000000-0000-7000-8000-000000000001',
		bidurId: '00000000-0000-7000-8000-000000000001',
		skpdId: testSkpdId,
		rkaSkpdId: testRkaSkpdMurniId,
		subSkpdId: '00000000-0000-7000-8000-000000000001',
		programId: '00000000-0000-7000-8000-000000000001',
		giatId: '00000000-0000-7000-8000-000000000001',
		subGiatId: '00000000-0000-7000-8000-000000000002',
		rkaGiatId: testRkaGiatMurniId,
		jadwalId: testJadwalMurniId,
		waktuAwal: 1,
		waktuAkhir: 12,
		kodeUrusan: '2',
		namaUrusan: 'Urusan Laporan',
		kodeBidur: '2.11',
		namaBidur: 'Bidang Urusan Laporan',
		kodeSkpd: '2.11.0.00.0.00.01.0000',
		namaSkpd: 'SKPD Laporan',
		kodeProgram: '2.11.01',
		namaProgram: 'Program Laporan',
		kodeGiat: 'OTHER_GIAT', // mismatch program
		namaGiat: 'Kegiatan Laporan Mismatch',
		kodeSubGiat: 'OTHER_SUBGIAT', // mismatch giat
		namaSubGiat: 'Sub Kegiatan Laporan Mismatch',
		kodeSbl: '2.11.01.2.01.0002.1.1.1.1',
		pagu: 0,
		paguMurni: 0,
		paguIndikatif: 0,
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
	});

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
			kodeUrusan: '2',
			namaUrusan: 'Urusan Laporan',
			kodeBidur: '2.11',
			namaBidur: 'Bidang Urusan Laporan',
			kodeSkpd: '2.11.0.00.0.00.01.0000',
			namaSkpd: 'SKPD Laporan',
			kodeProgram: '2.11.01',
			namaProgram: 'Program Laporan',
			kodeGiat: '2.11.01.2.01',
			namaGiat: 'Kegiatan Laporan',
			kodeSubGiat: '2.11.01.2.01.0001',
			namaSubGiat: 'Sub Kegiatan Laporan Perubahan',
			kodeSbl: '2.11.01.2.01.0001.1.1.1.1',
			pagu: 25000000,
			paguMurni: 10000000,
			paguIndikatif: 25000000,
			paguNDepan: 15000000,
			paguNLalu: 8000000,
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
			sipdId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSumberDanaId = sd.id;

	// Seed RKA Sub Giat Dana
	const [subGiatDanaPerubahan] = await db
		.insert(rkaSubGiatDana)
		.values({
			pagu: 5000000,
			nama: 'Sumber Dana Laporan',
			kode: '5.1.1.1',
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			sumberDanaId: testSumberDanaId,
			sipdId: 9900,
			sipdSumberDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed a second Sumber Dana with unique sipdId 9901
	const [sd2] = await db
		.insert(sumberDana)
		.values({
			kodeDana: '5.1.1.2',
			namaDana: 'Sumber Dana Laporan Kedua',
			level: 1,
			status: 1,
			setInput: 1,
			setKabKota: 1,
			setProv: 0,
			sipdId: 9901,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed a second RKA Sub Giat Dana for Perubahan
	await db
		.insert(rkaSubGiatDana)
		.values({
			pagu: 3000000,
			nama: 'Sumber Dana Laporan Kedua',
			kode: '5.1.1.2',
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			sumberDanaId: sd2.id,
			sipdId: 9901,
			sipdSumberDanaId: 9901,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	const [subGiatDanaMurni] = await db
		.insert(rkaSubGiatDana)
		.values({
			pagu: 5000000,
			nama: 'Sumber Dana Laporan Murni',
			kode: '5.1.1.1',
			rkaSubGiatId: testRkaSubGiatMurniId,
			sumberDanaId: testSumberDanaId,
			sipdId: 9900,
			sipdSumberDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed RKA Sub Giat Lokasi
	await db
		.insert(rkaSubGiatLokasi)
		.values({
			namaKabKota: 'Kab Lembata',
			namaCamat: 'Nubatukan',
			namaLurah: '',
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	await db
		.insert(rkaSubGiatLokasi)
		.values({
			namaKabKota: 'Kab Lembata',
			namaCamat: '',
			namaLurah: '',
			rkaSubGiatId: testRkaSubGiatMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed Akuns
	const akunOperasi = await seedAkunWithParents('5.1.01.01.0001.0001', 'Akun Belanja Laporan');
	const akunModal = await seedAkunWithParents('5.2.02.01.0001.0001', 'Akun Modal Laporan');
	const akunBtt = await seedAkunWithParents('5.3.01.01.0001.0001', 'Akun BTT Laporan');
	const akunTransfer = await seedAkunWithParents('5.4.01.01.0001.0001', 'Akun Transfer Laporan');

	// Groups and Kets
	const [rinciKel] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Belanja Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			sipdDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	const [rinciKet] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Belanja Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Murni calculation items
	const [rinciKelMurni] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Belanja Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatMurniId,
			sipdDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	const [rinciKetMurni] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Belanja Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Insert Murni calculations (Operasi: 10,000,000)
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000001',
			namaStandarHarga: 'PNS Standard 1',
			koefisien: '1 Orang x 10 Bulan',
			koefisienMurni: '1 Orang x 10 Bulan',
			spek: 'PNS',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 10,
			volume: 10,
			volumeMurni: 10,
			hargaSatuan: 1000000,
			hargaSatuanMurni: 1000000,
			totalHarga: 10000000,
			totalHargaMurni: 10000000,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunOperasi.id,
			rkaSubGiatId: testRkaSubGiatMurniId,
			kelompokId: rinciKelMurni.id,
			keteranganId: rinciKetMurni.id,
			rkaSubGiatDanaId: subGiatDanaMurni.id,
			sipdDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Insert Perubahan calculations (Operasi: 15,000,000; Modal: 10,000,000)
	await db.insert(rkaSubGiatRinci).values([
		{
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000001',
			namaStandarHarga: 'PNS Standard 1',
			koefisien: '1 Orang x 15 Bulan',
			koefisienMurni: '1 Orang x 10 Bulan',
			spek: 'PNS',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 15,
			volume: 15,
			volumeMurni: 10,
			hargaSatuan: 1000000,
			hargaSatuanMurni: 1000000,
			totalHarga: 15000000,
			totalHargaMurni: 10000000,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunOperasi.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet.id,
			rkaSubGiatDanaId: subGiatDanaPerubahan.id,
			sipdDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			jenisBl: 'BARJAS-MODAL',
			kodeAkun: '5.2.02.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000002',
			namaStandarHarga: 'Mobil Dinas',
			koefisien: '1 Unit',
			koefisienMurni: '',
			spek: '4 Roda',
			sat1: 'Unit',
			vol1: 1,
			volume: 1,
			volumeMurni: 0,
			hargaSatuan: 10000000,
			hargaSatuanMurni: 0,
			totalHarga: 10000000,
			totalHargaMurni: 0,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunModal.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet.id,
			rkaSubGiatDanaId: subGiatDanaPerubahan.id,
			sipdDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			jenisBl: 'BTT',
			kodeAkun: '5.3.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000003',
			namaStandarHarga: 'Bencana Alam',
			koefisien: '1 Paket',
			koefisienMurni: '',
			spek: 'Bencana',
			sat1: 'Paket',
			vol1: 1,
			volume: 1,
			volumeMurni: 0,
			hargaSatuan: 5000000,
			hargaSatuanMurni: 0,
			totalHarga: 5000000,
			totalHargaMurni: 0,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunBtt.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet.id,
			rkaSubGiatDanaId: subGiatDanaPerubahan.id,
			sipdDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			jenisBl: 'BANKEU',
			kodeAkun: '5.4.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000004',
			namaStandarHarga: 'Bantuan Sosial',
			koefisien: '1 Paket',
			koefisienMurni: '',
			spek: 'Bansos',
			sat1: 'Paket',
			vol1: 1,
			volume: 1,
			volumeMurni: 0,
			hargaSatuan: 3000000,
			hargaSatuanMurni: 0,
			totalHarga: 3000000,
			totalHargaMurni: 0,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunTransfer.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet.id,
			rkaSubGiatDanaId: subGiatDanaPerubahan.id,
			sipdDanaId: 9900,
			createdBy: adminUserId,
			updatedBy: adminUserId
		}
	]);
});

describe('Laporan Rekap Belanja SKPD', () => {
	it('should successfully get RKA Belanja SKPD Murni', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-skpd?rkaSkpdId=${testRkaSkpdMurniId}`,
			{ headers: authHeader }
		);

		expect(res.status).toBe(200);
		const json = (await res.json()) as any;

		expect(json).toHaveProperty('belanjaList');
		expect(json).toHaveProperty('rkaSkpd');
		expect(json).toHaveProperty('rkaJadwal');

		expect(json.rkaJadwal.isPerubahan).toBe(0);
		expect(json.rkaSkpd.namaSkpd).toBe('SKPD Laporan');

		const list = json.belanjaList;
		expect(list.length).toBeGreaterThanOrEqual(1);

		// First row is Group 0 (SKPD)
		const skpdRow = list[0];
		expect(skpdRow.group).toBe(0);
		expect(skpdRow.uraian).toBe('SKPD Laporan');
		expect(skpdRow.paguJumlahSesudah).toBe(10000000);
		expect(skpdRow.paguOperasiSesudah).toBe(10000000);
		expect(skpdRow.paguModalSesudah).toBe(0);

		// Find Urusan row
		const urusanRow = list.find((item: any) => item.group === 2);
		expect(urusanRow).toBeDefined();
		expect(urusanRow.kodeUrusan).toBe('2');

		// Find Sub Kegiatan row
		const subGiatRow = list.find((item: any) => item.group === 6);
		expect(subGiatRow).toBeDefined();
		expect(subGiatRow.kodeSubGiat).toBe('0001');
		expect(subGiatRow.sumberDana).toBe('Sumber Dana Laporan Murni');
		expect(subGiatRow.lokasi).toBe('Kab Lembata');
		expect(subGiatRow.paguNLalu).toBe(8000000);
		expect(subGiatRow.paguNDepan).toBe(12000000);
	});

	it('should successfully get RKAP Belanja SKPD Perubahan', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-skpd?rkaSkpdId=${testRkaSkpdPerubahanId}`,
			{ headers: authHeader }
		);

		expect(res.status).toBe(200);
		const json = (await res.json()) as any;

		expect(json.rkaJadwal.isPerubahan).toBe(1);

		const list = json.belanjaList;
		const skpdRow = list[0];

		// Total Perubahan is Operasi (15M) + Modal (10M) + BTT (5M) + Transfer (3M) = 33M
		// Total Murni is Operasi (10M) = 10M
		expect(skpdRow.paguJumlahSesudah).toBe(33000000);
		expect(skpdRow.paguJumlahSebelum).toBe(10000000);
		expect(skpdRow.selisih).toBe(23000000);

		expect(skpdRow.paguOperasiSesudah).toBe(15000000);
		expect(skpdRow.paguOperasiSebelum).toBe(10000000);

		expect(skpdRow.paguModalSesudah).toBe(10000000);
		expect(skpdRow.paguModalSebelum).toBe(0);

		expect(skpdRow.paguBttSesudah).toBe(5000000);
		expect(skpdRow.paguBttSebelum).toBe(0);

		expect(skpdRow.paguTransferSesudah).toBe(3000000);
		expect(skpdRow.paguTransferSebelum).toBe(0);

		const subGiatRow = list.find((item: any) => item.group === 6);
		expect(subGiatRow.sumberDana).toBe('Sumber Dana Laporan, Sumber Dana Laporan Kedua');
		expect(subGiatRow.lokasi).toBe('Kab Lembata, Kec. Nubatukan');
	});

	it('should successfully get RKA Belanja SKPD by skpdId and jadwalId', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-skpd?skpdId=${testSkpdId}&jadwalId=${testJadwalMurniId}`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(200);
		const json = (await res.json()) as any;
		expect(json.rkaJadwal.id).toBe(testJadwalMurniId);
	});

	it('should return 404 if RKA SKPD metadata does not exist', async () => {
		const res = await app.request(
			'/perencanaan/rka/laporan/belanja-skpd?rkaSkpdId=00000000-0000-7000-8000-ffffffffffff',
			{ headers: authHeader }
		);
		expect(res.status).toBe(404);
		const json = (await res.json()) as any;
		expect(json.errorCode).toBe('DATA_NOT_FOUND');
	});

	it('should return 404 if RKA SKPD has no sub-kegiatans', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-skpd?rkaSkpdId=${testRkaSkpdEmptyId}`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(404);
		const json = (await res.json()) as any;
		expect(json.errorCode).toBe('DATA_NOT_FOUND');
	});

	it('should return custom seeded kepalaSkpd and anggotaTapd when available in database', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/belanja-skpd?rkaSkpdId=${testRkaSkpdMurniId}`,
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
			`/perencanaan/rka/laporan/belanja-skpd?rkaSkpdId=${testRkaSkpdPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.kepalaSkpd.nama).toBe('Christianus Rimbaraya, S.E., M.M.');
		expect(data.anggotaTapd[0].nama).toBe('Sahali, S.T., M.M.');
	});
});
