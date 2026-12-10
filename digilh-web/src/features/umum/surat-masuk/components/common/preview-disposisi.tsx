'use client';

import { FooterSurat, PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import type { Pegawai } from '@/features/umum/pegawai/types';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/format';
import { SIFAT_SURAT } from '../../constants';
import type { SuratMasuk } from '../../types';

type PreviewDisposisiProps = {
	data: SuratMasuk;
	kopSurat?: KopSurat | null;
	penandatangan?: Pegawai | null;
};

const KEPALA_LIST = [
	'Sekretaris',
	'Kepala Bidang I',
	'Kepala Bidang II',
	'Kepala Bidang III',
	'Kepala Bidang IV'
];

export const PreviewDisposisi = ({ data, kopSurat, penandatangan }: PreviewDisposisiProps) => {
	const { formatPangkat } = usePangkatGolongan();
	const pangkatPenandatangan = penandatangan?.pangkatGolongan
		? formatPangkat(penandatangan.pangkatGolongan)
		: penandatangan?.kodePangkatGolongan
			? formatPangkat(penandatangan.kodePangkatGolongan)
			: '';

	return (
		<div className='bg-white text-[10pt] leading-none text-black not-print:p-6'>
			<PreviewKopSurat data={kopSurat} />

			<div className='border border-black'>
				<div className='border-b border-black p-1 text-center text-sm font-bold tracking-wide uppercase'>
					LEMBAR DISPOSISI
				</div>

				<div className='grid grid-cols-2 border-b border-black'>
					<div className='space-y-1.5 border-r border-black p-2.5'>
						<div className='grid grid-cols-[95px_10px_1fr] items-start'>
							<span>Surat dari</span>
							<span>:</span>
							<span className='font-medium'>{data.pengirim}</span>
						</div>
						<div className='grid grid-cols-[95px_10px_1fr] items-start'>
							<span>No. Surat</span>
							<span>:</span>
							<span className='font-medium'>{data.noSurat}</span>
						</div>
						<div className='grid grid-cols-[95px_10px_1fr] items-start'>
							<span>Tgl. Surat</span>
							<span>:</span>
							<span>{formatLongDate(data.tanggalSurat)}</span>
						</div>
						<div className='grid grid-cols-[95px_10px_1fr] items-start'>
							<span>Perihal</span>
							<span>:</span>
							<span>{data.perihal}</span>
						</div>
					</div>

					<div className='space-y-1.5 p-2.5'>
						<div className='grid grid-cols-[100px_10px_1fr] items-start'>
							<span>Diterima Tgl.</span>
							<span>:</span>
							<span>{formatLongDate(data.tanggalTerima)}</span>
						</div>
						<div className='grid grid-cols-[100px_10px_1fr] items-start'>
							<span>No. Agenda</span>
							<span>:</span>
							<span className='font-semibold'>{data.noUrut || '-'}</span>
						</div>
						<div className='grid grid-cols-[100px_10px_1fr] items-start'>
							<span>Sifat</span>
							<span>:</span>
							<div className='flex flex-wrap gap-x-3 gap-y-1'>
								{SIFAT_SURAT.map((item) => {
									const checked = data.sifat === item.value;
									return (
										<span className='inline-flex items-center gap-1' key={item.value}>
											<span className='inline-flex size-3.5 items-center justify-center border border-black text-[9pt] leading-none'>
												{checked ? '✓' : ''}
											</span>
											<span>{item.label}</span>
										</span>
									);
								})}
							</div>
						</div>
					</div>
				</div>

				<div className='border-b border-black p-1'>
					<p className='mb-2 font-medium'>Diteruskan kepada Sdr.:</p>
					<div className='flex flex-wrap items-center justify-center gap-2 text-sm'>
						{KEPALA_LIST.map((kepala, idx) => (
							<div className='flex items-center gap-2' key={`diteruskan-${idx + 1}`}>
								<span className='inline-block size-3.5 border border-black' />
								<span className='flex-1 pb-0.5'>{kepala}</span>
							</div>
						))}
					</div>
				</div>

				<div className='mx-auto border-b border-black'>
					<p className='p-1 text-center font-medium uppercase'>Isi Disposisi</p>
				</div>

				<div className='flex justify-end px-6 pt-2 pb-5'>
					<div className='w-64 text-left'>
						{penandatangan ? (
							<>
								<p className='font-medium'>{penandatangan.jabatan || 'Pejabat Penandatangan'},</p>
								<div className='h-16' />
								<p className='font-semibold underline'>{penandatangan.nama}</p>
								{pangkatPenandatangan && <p>{pangkatPenandatangan}</p>}
								{penandatangan.nip && <p>NIP. {formatNip(penandatangan.nip)}</p>}
							</>
						) : (
							<>
								<p className='font-medium'>Pejabat Penandatangan,</p>
								<div className='h-16' />
								<p className='border-b border-dotted border-black/60'>&nbsp;</p>
								<p className='text-xs text-black/60'>NIP.</p>
							</>
						)}
					</div>
				</div>
			</div>

			{kopSurat && <FooterSurat className='mt-3' data={kopSurat} />}
		</div>
	);
};
