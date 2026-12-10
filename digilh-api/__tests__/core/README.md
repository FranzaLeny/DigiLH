# Core Unit Tests

Unit test untuk file-file yang berada di `src/core/**`.

## Konvensi

- Struktur folder mencerminkan struktur di `src/core/`.
- Setiap file `.ts` yang memiliki logika runtime (bukan sekadar type) **WAJIB** memiliki unit test.
- File yang hanya berisi definisi tipe TypeScript tidak perlu di-test.
- Import dilakukan langsung dari source file (misal: `../../../src/core/utils/text`), bukan melalui barrel export untuk memastikan isolasi testing.

## Menjalankan Test Core

```bash
bun test __tests__/core/
```

## Cakupan Testing

1. **Constants**: Validasi nilai status dan regex UUID.
2. **Utils**: Pengujian pure functions untuk manipulasi teks, tanggal, environment, dan penanganan error.
3. **Lib**: Pengujian logika akses (RBAC) dan fungsionalitas library inti lainnya.
4. **Validators**: Validasi skema Zod global (seperti pagination).
