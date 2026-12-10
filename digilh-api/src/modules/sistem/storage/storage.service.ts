import { checkFileExists, deleteFile, generatePresignedUrl, getPublicUrl } from '@core/lib/s3';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError } from '@core/utils/error';

import {
	type PresignedBuildKey,
	type PresignedPostInput,
	type PresignedPostOutput,
	STORAGE_ENTITIES,
	type StorageEntity,
	type StorageFileInfo
} from './storage.model';
import { StoragePresignedInputSchema } from './storage.validator';

/**
 * Validasi apakah key mengandung userId (ownership check).
 * Key format selalu: {entity}/{userId}/...
 */
const isOwnedByUser = (key: string, userId: string): boolean => {
	const segments = key.split('/');
	if (segments[0] === 'presensi' && segments[1] === 'logs') {
		return segments.length >= 3 && segments[2] === userId;
	}
	return segments.length >= 2 && segments[1] === userId;
};

const buildKey = <E extends StorageEntity>(p: PresignedBuildKey<E>) => {
	return STORAGE_ENTITIES[p.entity].buildKey(p);
};

/**
 * Generate presigned POST URL untuk upload file.
 * Key SELALU mengandung session.userId untuk ownership tracking.
 */
export const createPresignedUploadUrl = async (
	input: PresignedPostInput,
	sessionUser: SessionUser
): Promise<PresignedPostOutput> => {
	const fileName = crypto.randomUUID();
	const valid: PresignedBuildKey<StorageEntity> = StoragePresignedInputSchema.parse({
		...input,
		userId: sessionUser.userId,
		fileName
	});

	const key = buildKey(valid);

	// Generate presigned POST
	const { url } = await generatePresignedUrl({
		key,
		contentType: input.contentType,
		contentLength: input.fileSize // Set exact client-declared size
	});

	const publicUrl = getPublicUrl(key);

	return { uploadUrl: url, publicUrl, key };
};

/**
 * Get preview URL untuk file.
 */
export const getFilePreviewUrl = (key: string): { publicUrl: string } => {
	const publicUrl = getPublicUrl(key);
	return { publicUrl };
};

/**
 * Check apakah file ada di storage.
 */
export const checkFile = async (key: string): Promise<StorageFileInfo> => {
	const exists = await checkFileExists({ key });
	const publicUrl = getPublicUrl(key);
	return { key, publicUrl, exists };
};

/**
 * Hapus file dari storage.
 * - Admin (storage:delete): bisa hapus file siapa saja.
 * - Pegawai (storage:deleteOwned): hanya bisa hapus file miliknya sendiri.
 *   Ownership divalidasi dari key yang HARUS mengandung userId.
 */
export const removeFile = async (
	key: string,
	sessionUser: SessionUser,
	isFullDeletePermission: boolean
): Promise<{ deleted: true }> => {
	// Ownership check: jika BUKAN admin (hanya punya deleteOwned),
	// pastikan key mengandung userId pemanggil
	if (!isFullDeletePermission) {
		if (!isOwnedByUser(key, sessionUser.userId)) {
			throw new AppError({
				statusCode: 403,
				errorCode: 'FORBIDDEN',
				message: 'Anda hanya dapat menghapus file milik Anda sendiri.'
			});
		}
	}

	// // Verifikasi file ada sebelum hapus
	// const exists = await checkFileExists({ key });
	// if (!exists) {
	// 	throw new AppError({
	// 		statusCode: 404,
	// 		errorCode: 'FILE_NOT_FOUND',
	// 		message: 'File tidak ditemukan di storage.'
	// 	});
	// }

	await deleteFile({ key });
	return { deleted: true };
};
