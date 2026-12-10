'use client';

import { AlertCircleIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormCheckboxField } from '@/shared/components/field/checkbox';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Field, FieldGroup } from '@/shared/components/ui/shadcn/field';
import { useTahun } from '@/shared/hooks/use-tahun';
import { zodResolver } from '@/shared/utils/zod';
import { type InputSigninSchema, type OutputSigninSchema, SigninSchema } from '../../schema';
import { type ErrorCode, getDefaultSignInValues, signIn } from '../../service';

export const SignInForm = () => {
	const errorMessages: Partial<Record<ErrorCode, string>> = {
		INVALID_EMAIL_OR_PASSWORD: 'Periksa kembali email dan password Anda.',
		INVALID_USERNAME_OR_PASSWORD: 'Periksa kembali username dan password Anda.'
	};
	const { replace } = useRouter();
	const [loading, setLoading] = useState(false);

	const searchParams = useSearchParams();

	const { tahun, setTahun } = useTahun();

	const {
		handleSubmit,
		control,
		setError,
		getValues,
		formState: { isSubmitting, errors, isReady }
	} = useForm<InputSigninSchema, unknown, OutputSigninSchema>({
		defaultValues: getDefaultSignInValues({ tahun }),
		resolver: zodResolver(SigninSchema),
		mode: 'onTouched'
	});

	const handleSuccess = async () => {
		setTahun(Number(getValues('tahun')));
		toast.success('Berhasil masuk');
		const rawCallbackUrl = searchParams.get('callbackUrl');
		const callbackUrl =
			rawCallbackUrl?.startsWith('/') && !rawCallbackUrl.startsWith('//')
				? rawCallbackUrl
				: '/dashboard';
		replace(callbackUrl);
	};
	const handleError = (code?: ErrorCode) => {
		const message = code ? errorMessages[code] : 'Terjadi kesalahan';
		toast.error(message);
		setError('root', { message: message || 'Terjadi kesalahan', type: 'value' });
		setLoading(false);
	};

	const onSubmit = async (data: OutputSigninSchema) => {
		setLoading(true);
		try {
			const { identifier, password } = data;

			const isEmail = identifier.includes('@');

			if (isEmail) {
				await signIn.email(
					{ email: identifier, password, rememberMe: data.rememberMe },
					{
						onSuccess: handleSuccess,
						onError: (c) => {
							handleError(c.error.code || '');
						}
					}
				);
			} else {
				const res = await signIn.username({
					username: identifier,
					password,
					rememberMe: data.rememberMe
				});
				if (res.data?.token) {
					await handleSuccess();
				} else {
					handleError(res.error?.code as ErrorCode);
				}
			}
		} catch {
			handleError('UNEXPECTED_ERROR');
		}
	};

	useEffect(() => {
		return () => {
			setLoading(false);
		};
	}, []);

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting || loading}>Memproses...</LoadingOverlay>
			<form className='relative' noValidate onSubmit={handleSubmit(onSubmit)}>
				<FieldGroup className='gap-4'>
					<FormTextField
						control={control}
						fieldName='identifier'
						label='Email/NIP'
						name='login_identifier'
						required
					/>
					<FormTextField
						control={control}
						fieldName='password'
						label='Kata Sandi'
						required
						type='password'
					/>
					<FormTahunField control={control} fieldName='tahun' label='Tahun' required />
					<FormCheckboxField control={control} fieldName='rememberMe' label='Ingat Saya' />
					{errors?.root?.message && (
						<Alert variant={errors?.root?.message ? 'destructive' : 'default'}>
							{errors?.root?.message && (
								<>
									<AlertCircleIcon />
									<AlertTitle>Gagal Masuk</AlertTitle>
								</>
							)}
							<AlertDescription>
								<p>{errors?.root?.message}</p>
							</AlertDescription>
						</Alert>
					)}
					<Field className='md:py-4'>
						<Button disabled={!isReady || isSubmitting || loading} type='submit'>
							Masuk
						</Button>
					</Field>
				</FieldGroup>
			</form>
		</>
	);
};
