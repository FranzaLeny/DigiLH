import { format, isValid, parse } from 'date-fns';

type NipInfo = {
	tanggalLahir: string | null;
	tanggalAsn: string | null;
	jenisKelamin: 'L' | 'P' | null;
};

export const REGEX_NIP_PNS = /^\d{8}\d{6}[12]\d{3}$/;
export const REGEX_NI_PPPK = /^\d{8}\d{4}\d{2}[12]\d{3}$/;

export const parseNip = (nip: string, isPns = true): NipInfo => {
	const valid = isPns ? REGEX_NIP_PNS.test(nip) : REGEX_NI_PPPK.test(nip);

	if (!valid) {
		return { tanggalLahir: null, tanggalAsn: null, jenisKelamin: null };
	}

	try {
		const genderDigit = Number(nip[14]);
		const tanggalLahirStr = nip.slice(0, 8);
		const tahunAsnStr = nip.slice(8, 12);
		const bulanAsnStr = isPns ? nip.slice(12, 14) : '01';

		const birthDate = parse(tanggalLahirStr, 'yyyyMMdd', new Date());
		const asnDate = parse(`${tahunAsnStr}${bulanAsnStr}01`, 'yyyyMMdd', new Date());

		return {
			tanggalLahir: isValid(birthDate) ? format(birthDate, 'yyyy-MM-dd') : null,
			tanggalAsn: isValid(asnDate) ? format(asnDate, 'yyyy-MM-dd') : null,
			jenisKelamin: genderDigit === 2 ? 'P' : genderDigit === 1 ? 'L' : null
		};
	} catch {
		return { tanggalLahir: null, tanggalAsn: null, jenisKelamin: null };
	}
};
