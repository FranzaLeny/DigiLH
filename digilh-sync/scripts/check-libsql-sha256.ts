import { createClient } from '@libsql/client';

async function main() {
	console.log('=== LibSQL / SQLite Capability Test ===\n');

	const client = createClient({
		url: 'file:digilh_sync.db'
	});

	// 1. Check SQLite Version & LibSQL Info
	try {
		const versionRes = await client.execute('SELECT sqlite_version() AS version;');
		console.log('SQLite Version:', versionRes.rows[0]?.version);
	} catch (e: any) {
		console.log('Error checking version:', e.message);
	}

	// 2. Check PRAGMA compile_options
	try {
		const compileRes = await client.execute('PRAGMA compile_options;');
		const options = compileRes.rows.map((r) => Object.values(r)[0]);
		console.log('\nCompile Options:');
		console.log(options.join(', '));
	} catch (e: any) {
		console.log('\nPRAGMA compile_options error:', e.message);
	}

	// 3. Check Available Functions (PRAGMA function_list)
	try {
		const funcRes = await client.execute('PRAGMA function_list;');
		const funcs = funcRes.rows.map((r) => (r as any).name);
		const uniqueFuncs = [...new Set(funcs)].sort();
		const hashFuncs = uniqueFuncs.filter((f) =>
			/sha|hash|crypto|md5|digest/i.test(String(f))
		);
		console.log('\nMatching Hash/Crypto Functions found in function_list:');
		if (hashFuncs.length > 0) {
			console.log(hashFuncs);
		} else {
			console.log('None found (function_list contains ' + uniqueFuncs.length + ' total functions).');
		}
	} catch (e: any) {
		console.log('\nPRAGMA function_list error:', e.message);
	}

	// 4. Test Candidate SQL Functions
	const testQueries = [
		{ name: "sha256('test')", sql: "SELECT sha256('test') AS result;" },
		{ name: "hex(sha256('test'))", sql: "SELECT hex(sha256('test')) AS result;" },
		{ name: "crypto_sha256('test')", sql: "SELECT crypto_sha256('test') AS result;" },
		{ name: "sha3('test')", sql: "SELECT sha3('test') AS result;" },
		{ name: "hex(sha3('test'))", sql: "SELECT hex(sha3('test')) AS result;" },
		{ name: "hex(sha3('test', 256))", sql: "SELECT hex(sha3('test', 256)) AS result;" },
		{ name: "md5('test')", sql: "SELECT md5('test') AS result;" }
	];

	console.log('\n--- Testing Candidate SQL Functions ---');
	for (const item of testQueries) {
		try {
			const res = await client.execute(item.sql);
			const val = res.rows[0]?.result;
			const displayVal =
				val instanceof ArrayBuffer
					? `ArrayBuffer(${val.byteLength}) [${Array.from(new Uint8Array(val).slice(0, 8)).join(', ')}...]`
					: val;
			console.log(`[SUPPORTED] ${item.name} -> result:`, displayVal);
		} catch (e: any) {
			console.log(`[NOT SUPPORTED] ${item.name} -> error: ${e.message}`);
		}
	}

	client.close();
}

main().catch(console.error);
