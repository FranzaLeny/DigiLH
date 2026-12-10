import { spawn } from 'bun';

const proc = spawn(['bun', 'test', '--coverage', '--reporter=dots'], {
	env: { ...process.env, FORCE_COLOR: '1' },
	stdout: 'pipe',
	stderr: 'pipe'
});

const strip = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '');

const liveStream = async (stream: ReadableStream) => {
	const reader = stream.getReader();
	const decoder = new TextDecoder();
	let buffer = '';

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;

		buffer += decoder.decode(value, { stream: true });

		// 👇 BARIS AJAIB: Cegah tabrakan!
		// Jika ada teks/titik yang langsung menempel ke garis tabel, paksa sisipkan Enter (\n)
		// buffer = buffer.replace(/([^\n])(-{5,})/g, "$1\n$2");
		buffer = buffer.replace(/([^\n|-])(-{5,})/g, '$1\n$2');
		const lines = buffer.split('\n');
		buffer = lines.pop() || '';

		for (const line of lines) {
			const isSkip = strip(line).includes('|  100.00 |  100.00 |');
			const isAll = strip(line).includes('All');
			if (!isSkip || isAll) {
				console.log(line);
			}
		}

		if (buffer.length > 0) {
			const cleanBuffer = strip(buffer);

			const isTableLine =
				cleanBuffer.startsWith(' ') ||
				cleanBuffer.startsWith('-') ||
				cleanBuffer.startsWith('File') ||
				cleanBuffer.startsWith('All files');

			if (!isTableLine) {
				process.stdout.write(buffer);
				buffer = '';
			}
		}
	}

	if (buffer.length > 0) {
		process.stdout.write(buffer);
	}
};

liveStream(proc.stdout);
liveStream(proc.stderr);
