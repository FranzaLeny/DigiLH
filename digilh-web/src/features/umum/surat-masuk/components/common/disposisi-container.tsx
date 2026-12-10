'use client';

import { ArrowLeftIcon, PrinterIcon } from 'lucide-react';
import { useState } from 'react';

import { SelectKopSurat } from '@/features/umum/kop-surat/components/common/field-kop-surat';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { SelectPegawai } from '@/features/umum/pegawai/components/common/field-pegawai';
import { useGetPegawaiDetail } from '@/features/umum/pegawai/hooks';
import { SelectField } from '@/shared/components/field/select';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Label } from '@/shared/components/ui/shadcn/label';
import { STATUS } from '@/shared/constants/status';
import { formatCSSPage, PAPER_SIZES, type PaperSizeKey } from '@/shared/utils/print-css';
import { PATHNAME } from '../../constants';
import type { SuratMasuk } from '../../types';
import { PreviewDisposisi } from './preview-disposisi';

const PAPER_SIZE_OPTIONS = (Object.keys(PAPER_SIZES) as PaperSizeKey[]).map((key) => ({
	value: key,
	label: PAPER_SIZES[key].label
}));

type DisposisiContainerProps = { data: SuratMasuk };

export const DisposisiContainer = ({ data }: DisposisiContainerProps) => {
	const [selectedKopId, setSelectedKopId] = useState<string | null>(null);
	const [selectedPegawaiId, setSelectedPegawaiId] = useState<string | null>(null);
	const [onlyTtd, setOnlyTtd] = useState(true);
	const [paperSize, setPaperSize] = useState<PaperSizeKey>('a4');

	const { data: defaultKop } = useGetKopSuratDetail({ id: 'default', skpdId: data.skpdId });
	const { data: selectedKop } = useGetKopSuratDetail(
		{ id: selectedKopId, skpdId: data.skpdId },
		{ enabled: Boolean(selectedKopId) }
	);
	const { data: selectedPegawai } = useGetPegawaiDetail(selectedPegawaiId || '', undefined, {
		enabled: Boolean(selectedPegawaiId)
	});

	const effectiveKop = selectedKopId ? selectedKop : defaultKop;
	const paper = PAPER_SIZES[paperSize];
	const cssPage = formatCSSPage({
		marginTop: 12,
		marginBottom: 12,
		marginLeft: 14,
		marginRight: 14,
		paperHeight: paper.height / 2,
		paperWidth: paper.width
	});

	return (
		<div className='space-y-4'>
			<style>{cssPage}</style>

			<div className='no-print bg-card flex flex-col gap-4 rounded-lg border p-4 shadow-xs print:hidden'>
				<div className='flex flex-wrap items-center justify-between gap-2'>
					<Button nativeButton={false} render={<Link href={PATHNAME} />} variant='outline'>
						<ArrowLeftIcon className='mr-2 size-4' />
						Kembali
					</Button>
					<Button onClick={() => window.print()} type='button'>
						<PrinterIcon className='mr-2 size-4' />
						Cetak Lembar Disposisi
					</Button>
				</div>

				<div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
					<SelectKopSurat
						label='Kop Surat'
						onChange={(id) => setSelectedKopId(id)}
						params={{ skpdId: data.skpdId, status: STATUS.ACTIVE }}
						useDefault
						value={selectedKopId}
					/>

					<div className='space-y-2'>
						<SelectPegawai
							label='Penandatangan Disposisi'
							onChange={(id) => setSelectedPegawaiId(id)}
							params={{ status: STATUS.ACTIVE, isTtd: onlyTtd ? 1 : undefined }}
							value={selectedPegawaiId}
						/>
						<div className='flex items-center gap-2'>
							<Checkbox
								checked={onlyTtd}
								id='filter-ttd-disposisi'
								onCheckedChange={(checked) => setOnlyTtd(Boolean(checked))}
							/>
							<Label className='text-muted-foreground text-xs' htmlFor='filter-ttd-disposisi'>
								Hanya tampilkan pejabat penandatangan
							</Label>
						</div>
					</div>

					<SelectField
						items={PAPER_SIZE_OPTIONS}
						label='Ukuran Kertas'
						onValueChange={(item) => {
							if (item?.value) setPaperSize(item.value);
						}}
						value={paperSize}
					/>
				</div>
			</div>

			<div className='flex justify-center overflow-x-auto pb-8 print:overflow-visible print:pb-0'>
				<div
					className='border bg-white shadow-md print:w-full print:border-0 print:shadow-none'
					style={{ width: `${paper.width}mm`, minHeight: `${paper.height / 2}mm` }}
				>
					<PreviewDisposisi
						data={data}
						kopSurat={effectiveKop}
						penandatangan={selectedPegawai ?? null}
					/>
				</div>
			</div>
		</div>
	);
};
