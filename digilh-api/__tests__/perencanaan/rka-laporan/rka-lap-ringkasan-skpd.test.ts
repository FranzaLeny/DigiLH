import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaPembiayaan } from '@modules/perencanaan/rka-pembiayaan/rka-pembiayaan.schema';
import { rkaPendapatan } from '@modules/perencanaan/rka-pendapatan/rka-pendapatan.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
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
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getSignedAdminUser } from '../../helpers/auth-helper';
import { TAHUN_RKA_LAPORAN_RINGKASAN_SKPD } from '../../helpers/tahun';

const TAHUN = TAHUN_RKA_LAPORAN_RINGKASAN_SKPD;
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
const testSkpdId = '00000000-0000-7000-8000-000000000007';
const testRkaSkpdMurniId = '00000000-0000-7000-8000-000000000007';
const testRkaSkpdPerubahanId = '00000000-0000-7000-8000-000000000008';
const testRkaSkpdEmptyId = '00000000-0000-7000-8000-000000000096';

const AKUN_NAMES: Record<string, string> = {
	'4': 'PENDAPATAN DAERAH',
	'4.1': 'PENDAPATAN ASLI DAERAH',
	'4.1.02': 'Retribusi Daerah',
	'4.1.02.01': 'Retribusi Jasa Umum',
	'4.1.02.01.0001': 'Retribusi Pelayanan Kesehatan',
	'4.1.02.01.0001.0001': 'Akun Pendapatan Laporan',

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

	'6': 'PEMBIAYAAN DAERAH',
	'6.1': 'PENERIMAAN PEMBIAYAAN DAERAH',
	'6.1.01': 'Penerimaan Pembiayaan',
	'6.1.01.01': 'Sisa Lebih Perhitungan Anggaran',
	'6.1.01.01.0001': 'Silpa Laporan',
	'6.1.01.01.0001.0001': 'Akun Pembiayaan Laporan'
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
			kode: 'Y.YY',
			nama: 'SKPD Ringkasan Laporan',
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning()
		.onConflictDoNothing();

	// Seed tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Test Tahapan Ringkasan Laporan',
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
			namaSubTahap: 'Penyusunan RKA Murni Ringkasan',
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
			namaSubTahap: 'Perubahan RKA Ringkasan',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalPerubahanId = jadwalPerubahan.id;

	// Seed RKA SKPD
	await db.insert(rkaSkpd).values([
		{
			id: testRkaSkpdMurniId,
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			skpdId: testSkpdId,
			unitId: testSkpdId,
			batasanPagu: 20000000,
			paguMurni: 20000000,
			pagu: 20000000,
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
			batasanPagu: 35000000,
			paguMurni: 20000000,
			pagu: 35000000,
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

	// Seed giat murni
	const [giatMurni] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 301,
			giatId: '00000000-0000-7000-8000-000000000101',
			kodeBl: '5.1.01.01',
			sasaran: 'Sasaran Ringkasan Murni',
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
			sipdBlId: 302,
			giatId: '00000000-0000-7000-8000-000000000102',
			kodeBl: '5.1.01.02',
			sasaran: 'Sasaran Ringkasan Perubahan',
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
			giatId: '00000000-0000-7000-8000-000000000101',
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
			namaSkpd: 'SKPD Ringkasan Laporan',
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
			giatId: '00000000-0000-7000-8000-000000000102',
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
			namaSkpd: 'SKPD Ringkasan Laporan',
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

	// Seed Sumber Dana with unique sipdId 9910 to avoid collision
	const [sd] = await db
		.insert(sumberDana)
		.values({
			kodeDana: '5.1.1.1',
			namaDana: 'Sumber Dana Ringkasan Laporan',
			level: 1,
			status: 1,
			setInput: 1,
			setKabKota: 1,
			setProv: 0,
			sipdId: 9910,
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
			nama: 'Sumber Dana Ringkasan Laporan',
			kode: '5.1.1.1',
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			sumberDanaId: testSumberDanaId,
			sipdId: 9910,
			sipdSumberDanaId: 9910,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	const [subGiatDanaMurni] = await db
		.insert(rkaSubGiatDana)
		.values({
			pagu: 5000000,
			nama: 'Sumber Dana Ringkasan Laporan Murni',
			kode: '5.1.1.1',
			rkaSubGiatId: testRkaSubGiatMurniId,
			sumberDanaId: testSumberDanaId,
			sipdId: 9910,
			sipdSumberDanaId: 9910,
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
	const akunPendapatanObj = await seedAkunWithParents(
		'4.1.02.01.0001.0001',
		'Akun Pendapatan Laporan'
	);
	const akunOperasi = await seedAkunWithParents('5.1.01.01.0001.0001', 'Akun Belanja Laporan');
	const akunModal = await seedAkunWithParents('5.2.02.01.0001.0001', 'Akun Modal Laporan');

	// Groups and Kets
	const [rinciKel] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Belanja Ringkasan Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			sipdDanaId: 9910,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	const [rinciKet] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Belanja Ringkasan Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatPerubahanId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Murni calculation items
	const [rinciKelMurni] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Belanja Ringkasan Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatMurniId,
			sipdDanaId: 9910,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	const [rinciKetMurni] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Belanja Ringkasan Laporan 1',
			rkaSubGiatAktifId: testRkaSubGiatMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Insert Murni calculations (Belanja Operasi: 12,000,000)
	await db
		.insert(rkaSubGiatRinci)
		.values({
			jenisBl: 'BTL-GAJI',
			kodeAkun: '5.1.01.01.0001.0001',
			standarHargaId: '00000000-0000-7000-8000-000000000001',
			namaStandarHarga: 'PNS Standard 1',
			koefisien: '1 Orang x 12 Bulan',
			koefisienMurni: '1 Orang x 12 Bulan',
			spek: 'PNS',
			sat1: 'Orang',
			sat2: 'Bulan',
			vol1: 1,
			vol2: 12,
			volume: 12,
			volumeMurni: 12,
			hargaSatuan: 1000000,
			hargaSatuanMurni: 1000000,
			totalHarga: 12000000,
			totalHargaMurni: 12000000,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunOperasi.id,
			rkaSubGiatId: testRkaSubGiatMurniId,
			kelompokId: rinciKelMurni.id,
			keteranganId: rinciKetMurni.id,
			rkaSubGiatDanaId: subGiatDanaMurni.id,
			sipdDanaId: 9910,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Insert Perubahan calculations (Belanja Operasi: 15,000,000; Belanja Modal: 8,000,000)
	await db.insert(rkaSubGiatRinci).values([
		{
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
			pajak: 0,
			pajakMurni: 0,
			akunId: akunOperasi.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet.id,
			rkaSubGiatDanaId: subGiatDanaPerubahan.id,
			sipdDanaId: 9910,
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
			hargaSatuan: 8000000,
			hargaSatuanMurni: 0,
			totalHarga: 8000000,
			totalHargaMurni: 0,
			pajak: 0,
			pajakMurni: 0,
			akunId: akunModal.id,
			rkaSubGiatId: testRkaSubGiatPerubahanId,
			kelompokId: rinciKel.id,
			keteranganId: rinciKet.id,
			rkaSubGiatDanaId: subGiatDanaPerubahan.id,
			sipdDanaId: 9910,
			createdBy: adminUserId,
			updatedBy: adminUserId
		}
	]);

	// Seed RKA Pendapatan (Murni: 15,000,000)
	await db.insert(rkaPendapatan).values([
		{
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdMurniId,
			akunId: akunPendapatanObj.id,
			uraian: 'Uraian Pendapatan Murni',
			keterangan: 'Ket Pendapatan',
			volume: 1,
			satuan: 'Tahun',
			koefisien: '1 Tahun',
			nilai: 15000000,
			total: 15000000,
			volumeMurni: 1,
			satuanMurni: 'Tahun',
			koefisienMurni: '1 Tahun',
			nilaiMurni: 15000000,
			totalMurni: 15000000,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdPerubahanId,
			akunId: akunPendapatanObj.id,
			uraian: 'Uraian Pendapatan Perubahan',
			keterangan: 'Ket Pendapatan',
			volume: 1,
			satuan: 'Tahun',
			koefisien: '1 Tahun',
			nilai: 20000000,
			total: 20000000,
			volumeMurni: 1,
			satuanMurni: 'Tahun',
			koefisienMurni: '1 Tahun',
			nilaiMurni: 15000000,
			totalMurni: 15000000,
			jadwalId: testJadwalPerubahanId,
			jadwalMurniId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		}
	]);

	// Seed Akuns for Pembiayaan
	const akunPembiayaanObj = await seedAkunWithParents(
		'6.1.01.01.0001.0001',
		'Akun Pembiayaan Laporan'
	);

	// Seed RKA Pembiayaan Murni (total: 2,000,000)
	await db
		.insert(rkaPembiayaan)
		.values({
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdMurniId,
			akunId: akunPembiayaanObj.id,
			uraian: 'Uraian Pembiayaan Murni',
			keterangan: 'Ket Pembiayaan',
			volume: 1,
			satuan: 'Tahun',
			koefisien: '1 Tahun',
			nilai: 2000000,
			total: 2000000,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RKA Pembiayaan Murni Kedua Unmatched (total: 1,000,000)
	await db
		.insert(rkaPembiayaan)
		.values({
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdMurniId,
			akunId: akunPembiayaanObj.id,
			uraian: 'Uraian Pembiayaan Murni Kedua Unmatched',
			keterangan: 'Ket Pembiayaan',
			volume: 1,
			satuan: 'Tahun',
			koefisien: '1 Tahun',
			nilai: 1000000,
			total: 1000000,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RKA Pembiayaan Perubahan (total: 5,000,000)
	await db
		.insert(rkaPembiayaan)
		.values({
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdPerubahanId,
			akunId: akunPembiayaanObj.id,
			uraian: 'Uraian Pembiayaan Murni',
			keterangan: 'Ket Pembiayaan',
			volume: 1,
			satuan: 'Tahun',
			koefisien: '1 Tahun',
			nilai: 5000000,
			total: 5000000,
			jadwalId: testJadwalPerubahanId,
			jadwalMurniId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});
});

describe('Laporan Ringkasan SKPD', () => {
	it('should successfully get RKA Ringkasan SKPD Murni', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/ringkasan-skpd?rkaSkpdId=${testRkaSkpdMurniId}`,
			{ headers: authHeader }
		);

		expect(res.status).toBe(200);
		const json = (await res.json()) as any;

		expect(json).toHaveProperty('ringkasanList');
		expect(json).toHaveProperty('rkaSkpd');
		expect(json).toHaveProperty('rkaJadwal');

		expect(json.rkaJadwal.isPerubahan).toBe(0);
		expect(json.rkaSkpd.namaSkpd).toBe('SKPD Ringkasan Laporan');

		const list = json.ringkasanList;
		expect(list.length).toBeGreaterThanOrEqual(1);

		// Find Pendapatan Level 1 row (kodeAkun: '4')
		const pendapatanRow = list.find((item: any) => item.kodeAkun === '4');
		expect(pendapatanRow).toBeDefined();
		// In Murni, sebelum (Murni) is 0 because isPerubahan is false
		expect(pendapatanRow.jumlahSesudah).toBe(15000000);
		expect(pendapatanRow.jumlahSebelum).toBe(0);

		// Find Belanja Level 1 row (kodeAkun: '5')
		const belanjaRow = list.find((item: any) => item.kodeAkun === '5');
		expect(belanjaRow).toBeDefined();
		expect(belanjaRow.jumlahSesudah).toBe(12000000);
		expect(belanjaRow.jumlahSebelum).toBe(0);

		// Check Surplus Defisit row (group: 5)
		const surplusRow = list.find((item: any) => item.group === 5);
		expect(surplusRow).toBeDefined();
		expect(surplusRow.uraian).toBe('Total Surplus / (Defisit)');
		expect(surplusRow.jumlahSesudah).toBe(3000000); // 15M - 12M = 3M
		expect(surplusRow.jumlahSebelum).toBe(0);

		// Check Pembiayaan Neto row (group: 7)
		const netoRow = list.find((item: any) => item.group === 7);
		expect(netoRow).toBeDefined();
		expect(netoRow.uraian).toBe('Pembiayaan Neto');
		expect(netoRow.jumlahSesudah).toBe(3000000);
		expect(netoRow.jumlahSebelum).toBe(0);
	});

	it('should successfully get RKAP Ringkasan SKPD Perubahan', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/ringkasan-skpd?rkaSkpdId=${testRkaSkpdPerubahanId}`,
			{ headers: authHeader }
		);

		expect(res.status).toBe(200);
		const json = (await res.json()) as any;

		expect(json.rkaJadwal.isPerubahan).toBe(1);

		const list = json.ringkasanList;

		// Find Pendapatan Level 1 row (kodeAkun: '4')
		const pendapatanRow = list.find((item: any) => item.kodeAkun === '4');
		expect(pendapatanRow.jumlahSesudah).toBe(20000000); // Perubahan: 20M
		expect(pendapatanRow.jumlahSebelum).toBe(15000000); // Murni: 15M
		expect(pendapatanRow.selisih).toBe(5000000);

		// Find Belanja Level 1 row (kodeAkun: '5')
		const belanjaRow = list.find((item: any) => item.kodeAkun === '5');
		expect(belanjaRow.jumlahSesudah).toBe(23000000); // Perubahan: 15M + 8M = 23M
		expect(belanjaRow.jumlahSebelum).toBe(12000000); // Murni: 12M
		expect(belanjaRow.selisih).toBe(11000000);

		// Check Surplus Defisit row (group: 5)
		const surplusRow = list.find((item: any) => item.group === 5);
		// Murni surplus = 15M - 12M = 3M
		// Perubahan surplus = 20M - 23M = -3M
		expect(surplusRow.jumlahSebelum).toBe(3000000);
		expect(surplusRow.jumlahSesudah).toBe(-3000000);
		expect(surplusRow.selisih).toBe(-6000000);

		// Check Pembiayaan Neto row (group: 7)
		const netoRow = list.find((item: any) => item.group === 7);
		expect(netoRow).toBeDefined();
		expect(netoRow.jumlahSebelum).toBe(3000000);
		expect(netoRow.jumlahSesudah).toBe(5000000);
		expect(netoRow.selisih).toBe(2000000);
	});

	it('should successfully get RKA Ringkasan SKPD by skpdId and jadwalId', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/ringkasan-skpd?skpdId=${testSkpdId}&jadwalId=${testJadwalMurniId}`,
			{ headers: authHeader }
		);

		expect(res.status).toBe(200);
		const json = (await res.json()) as any;
		expect(json.rkaJadwal.id).toBe(testJadwalMurniId);
	});

	it('should return 404 if RKA SKPD metadata does not exist', async () => {
		const res = await app.request(
			'/perencanaan/rka/laporan/ringkasan-skpd?rkaSkpdId=00000000-0000-7000-8000-ffffffffffff',
			{ headers: authHeader }
		);
		expect(res.status).toBe(404);
		const json = (await res.json()) as any;
		expect(json.errorCode).toBe('DATA_NOT_FOUND');
	});

	it('should return 404 if RKA SKPD has no sub-kegiatans', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/ringkasan-skpd?rkaSkpdId=${testRkaSkpdEmptyId}`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(404);
		const json = (await res.json()) as any;
		expect(json.errorCode).toBe('DATA_NOT_FOUND');
	});
});
