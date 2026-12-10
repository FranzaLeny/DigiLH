export type StorageEntity = 'presensi' | 'profile' | 'berita' | 'dokumen-publik' | 'program';

export type TipePresensi = 'masuk' | 'pulang' | 'mulai-istirahat' | 'selesai-istirahat' | 'absen';

// export type AllowedFileContentType<K extends StorageEntity> = K extends 'presensi'
// 	? 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf' | 'image/jpg'
// 	: K extends 'profile'
// 		? 'image/jpeg' | 'image/png' | 'image/webp' | 'image/jpg'
// 		: never;

type BuildeKeyParams<K extends StorageEntity> = K extends 'presensi'
	? { userId: string; tanggal: string; tipePresensi: TipePresensi; fileName: string }
	: K extends 'profile'
		? { userId: string; fileName: string }
		: { tipe: string; id: string; fileName: string };

// Konfigurasi per entity — whitelist entity yang diizinkan
export interface StorageEntityConfig<K extends StorageEntity> {
	// allowedContentTypes: AllowedFileContentType<K>[];
	maxSizeBytes: number;
	buildKey: (params: BuildeKeyParams<K>) => string;
}

export const STORAGE_ENTITIES: { [K in StorageEntity]: StorageEntityConfig<K> } = {
	presensi: {
		maxSizeBytes: 5 * 1024 * 1024, // 5MB
		// Key format: presensi/{userId}/{tanggal}/{tipePresensi}/{fileName}
		buildKey: (params) => {
			if (params.tipePresensi === 'absen') {
				return `presensi/${params.userId}/${params.tanggal}/${params.tipePresensi}/${params.fileName}`;
			}
			return `presensi/logs/${params.userId}/${params.tanggal}/${params.tipePresensi}/${params.fileName}`;
		}
	},
	profile: {
		maxSizeBytes: 2 * 1024 * 1024, // 2MB
		// Key format: profile/{userId}/{fileName}
		buildKey: (params) => `profile/${params.userId}/${params.fileName}`
	},
	berita: {
		maxSizeBytes: 5 * 1024 * 1024, // 5MB
		// Key format: berita/{tipe}/{id}/{fileName}
		buildKey: (params) => `berita/${params.tipe}/${params.id}/${params.fileName}`
	},
	'dokumen-publik': {
		maxSizeBytes: 25 * 1024 * 1024, // 25MB
		// Key format: dokumen-publik/{tipe}/{id}/{fileName}
		buildKey: (params) => `dokumen-publik/${params.tipe}/${params.id}/${params.fileName}`
	},
	program: {
		maxSizeBytes: 5 * 1024 * 1024, // 5MB
		// Key format: program/{tipe}/{id}/{fileName}
		buildKey: (params) => `program/${params.tipe}/${params.id}/${params.fileName}`
	}
	// Tambah entity baru di sini tanpa ubah kode lain
};

export interface PresignedPostInput {
	entity: StorageEntity;
	fileSize: number;
	contentType: string;
	[key: string]: unknown;
}

export type PresignedBuildKey<T extends StorageEntity> = {
	entity: T;
	contentType: string;
	fileSize: number;
} & BuildeKeyParams<T>;

export interface PresignedPostOutput {
	uploadUrl: string;
	publicUrl: string;
	key: string;
}

export interface StorageFileInfo {
	key: string;
	publicUrl: string;
	exists: boolean;
}
