import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'bun';

async function walkDir(dir: string): Promise<string[]> {
	const files = await fs.readdir(dir);
	const jsonFiles: string[] = [];
	for (const file of files) {
		const filePath = path.join(dir, file);
		const stat = await fs.stat(filePath);
		if (stat.isDirectory()) {
			const nestedFiles = await walkDir(filePath);
			jsonFiles.push(...nestedFiles);
		} else if (file.endsWith('.json')) {
			jsonFiles.push(filePath);
		}
	}
	return jsonFiles.sort((a, b) => path.basename(a).localeCompare(path.basename(b)));
}

async function mergeOpenapi() {
	const dir = path.join(process.cwd(), 'public', 'api-json');
	const outPath = path.join(process.cwd(), 'public', 'openapi.json');

	const jsonFiles = await walkDir(dir);

	const baseSpec = {
		openapi: '3.1.0',
		info: { title: 'DigiLH API', description: 'API Reference for DigiLH', version: '1.0.0' },
		servers: [
			{ url: '/', description: 'Root API (for auth, etc.)' },
			{ url: '/api', description: 'API Server V1' }
		],
		tags: [] as any[],
		paths: {} as Record<string, any>,
		components: { schemas: {} as Record<string, any>, securitySchemes: {} as Record<string, any> },
		security: [{ bearerAuth: [] }] as any[]
	};

	let mergedCount = 0;
	for (const filePath of jsonFiles) {
		const content = await fs.readFile(filePath, 'utf-8');
		const spec = JSON.parse(content);

		// Merge tags
		if (spec.tags) {
			for (const tag of spec.tags) {
				const exsts = baseSpec.tags.find((t: any) => t.name === tag.name);
				if (!exsts) {
					baseSpec.tags.push(tag);
				}
			}
		}

		// Merge paths
		if (spec.paths) {
			Object.assign(baseSpec.paths, spec.paths);
		}

		// Merge components
		if (spec.components) {
			if (spec.components.schemas) {
				Object.assign(baseSpec.components.schemas, spec.components.schemas);
			}
			if (spec.components.securitySchemes) {
				Object.assign(baseSpec.components.securitySchemes, spec.components.securitySchemes);
			}
		}
		mergedCount++;
	}
	baseSpec.tags.sort((a: any, b: any) => a.name.localeCompare(b.name));
	await fs.writeFile(outPath, JSON.stringify(baseSpec, null, 2));
	const proc = spawn(['bunx', 'biome', 'format', '--write', '--files-max-size=10485760', outPath], {
		stdout: 'inherit',
		stdin: 'inherit',
		stderr: 'inherit'
	});

	const exitCode = await proc.exited;

	if (exitCode !== 0) {
		console.error(`❌ Command failed: bunx biome format --write ${outPath}`);
		process.exit(exitCode);
	}
	console.info(`Successfully merged ${mergedCount} files into openapi.json`);
}

mergeOpenapi().catch(console.error);
