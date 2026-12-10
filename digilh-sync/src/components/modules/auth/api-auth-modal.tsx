import { getErrorMessage } from '@shared/utils/error';
import { EyeIcon, EyeOffIcon, KeyRoundIcon, ServerIcon, UserIcon, XIcon } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Dialog, DialogPopup, DialogTitle } from '@/components/ui/shadcn/dialog';
import { Field, FieldLabel } from '@/components/ui/shadcn/field';
import { Input } from '@/components/ui/shadcn/input';
import { useSession } from '@/hooks/use-session';

interface ApiAuthModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export const ApiAuthModal: React.FC<ApiAuthModalProps> = ({ isOpen, onClose }) => {
	const { login, refetchSession } = useSession();
	const [creds, setCreds] = useState({ username: '199211292019031007', password: 'password' });
	const [showPwd, setShowPwd] = useState<boolean>(false);
	const [status, setStatus] = useState<string>('');
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!creds.username || !creds.password) {
			setStatus('Username dan password harus diisi');
			return;
		}

		setIsLoading(true);
		setStatus('Memproses login ke API Backend...');

		try {
			const payload = {
				username: creds.username,
				password: creds.password,
				...(creds.username.includes('@') ? { email: creds.username, username: undefined } : {})
			};

			await login(payload);
			await refetchSession();
			setStatus('Berhasil terhubung ke API Backend!');
			setTimeout(() => {
				onClose();
			}, 500);
		} catch (err: unknown) {
			setStatus(`Error: ${getErrorMessage(err)}`);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<DialogPopup
				showCloseButton={false}
				className='border-border bg-card text-card-foreground rounded-xl border p-6 shadow-2xl sm:max-w-md'
			>
				{/* Dialog Header */}
				<div className='border-border mb-4 flex items-center justify-between border-b pb-4'>
					<div className='flex items-center gap-2.5'>
						<div className='rounded-lg border border-blue-500/20 bg-blue-500/15 p-2 text-blue-600 dark:text-blue-400'>
							<ServerIcon className='size-5' />
						</div>
						<div>
							<DialogTitle className='text-base font-bold tracking-tight'>
								Otentikasi API Backend (DigiLH)
							</DialogTitle>
							<p className='text-muted-foreground mt-0.5 text-xs'>
								Hubungkan perangkat ke server lokal/DigiLH
							</p>
						</div>
					</div>
					<Button
						type='button'
						variant='ghost'
						size='icon-xs'
						onClick={onClose}
						className='text-muted-foreground hover:text-foreground cursor-pointer'
					>
						<XIcon className='size-4' />
					</Button>
				</div>

				{/* Alert / Status Badge */}
				{status && (
					<Badge
						variant={status.includes('Error') || status.includes('Gagal') ? 'destructive' : 'default'}
						className='mb-4 w-full justify-center px-3 py-1.5 text-center text-xs leading-tight font-medium wrap-break-word'
					>
						{status}
					</Badge>
				)}

				<form onSubmit={handleLogin} className='space-y-4'>
					<Field>
						<FieldLabel htmlFor='apiUsername' className='flex items-center gap-1.5 text-xs font-semibold'>
							<UserIcon className='text-muted-foreground size-3.5' />
							<span>Username / Email</span>
						</FieldLabel>
						<Input
							id='apiUsername'
							type='text'
							className='w-full'
							value={creds.username}
							onChange={(e) => setCreds({ ...creds, username: e.target.value })}
							placeholder='Masukkan Username'
							required
						/>
					</Field>

					<Field>
						<FieldLabel htmlFor='apiPassword' className='flex items-center gap-1.5 text-xs font-semibold'>
							<KeyRoundIcon className='text-muted-foreground size-3.5' />
							<span>Password</span>
						</FieldLabel>
						<div className='relative flex items-center'>
							<Input
								id='apiPassword'
								type={showPwd ? 'text' : 'password'}
								className='w-full pr-10'
								value={creds.password}
								onChange={(e) => setCreds({ ...creds, password: e.target.value })}
								placeholder='Masukkan Password'
								required
							/>
							<Button
								type='button'
								variant='ghost'
								size='icon-xs'
								onClick={() => setShowPwd(!showPwd)}
								className='text-muted-foreground hover:text-foreground absolute right-2 cursor-pointer rounded-lg'
							>
								{showPwd ? <EyeOffIcon className='size-4' /> : <EyeIcon className='size-4' />}
							</Button>
						</div>
					</Field>

					<div className='border-border mt-6 flex items-center justify-end gap-2.5 border-t pt-4'>
						<Button
							type='button'
							variant='outline'
							onClick={onClose}
							disabled={isLoading}
							className='cursor-pointer text-xs'
						>
							Batal
						</Button>
						<Button
							type='submit'
							variant='default'
							disabled={isLoading}
							className='min-w-28 cursor-pointer bg-blue-600 text-xs text-white hover:bg-blue-700'
						>
							{isLoading ? 'Memproses...' : 'Hubungkan API'}
						</Button>
					</div>
				</form>
			</DialogPopup>
		</Dialog>
	);
};
