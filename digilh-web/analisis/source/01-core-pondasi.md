# Analisis Kode: Core & Pondasi

> **Panduan**: Ikuti prosedur di [00-panduan-eksekusi.md](./00-panduan-eksekusi.md).  
> **Cakupan**: Types global, proxy, config, constants, server-actions, lib, utils, hooks, providers.  
> **Catatan**: Simpan file ini segera setelah selesai menganalisis 1 file kode untuk mencegah hilangnya progress jika terjadi gangguan koneksi/jaringan.

| File                                                                                         | Status      | Commit ID | Waktu            | Review Rules   | Potensi Bugs |
| -------------------------------------------------------------------------------------------- | ----------- | --------- | ---------------- | -------------- | ------------ |
| [Global Types](../../src/global.d.ts)                                                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Proxy](../../src/proxy.ts)                                                                  | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Config App](../../src/shared/config/app-config.ts)                                          | [x] Selesai | f124051   | 2026-12-06 19:21 | Sesuai standar | Aman         |
| [Config Navigation](../../src/shared/config/navigation-config.ts)                            | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Config SEO Config](../../src/shared/config/seo-config.ts)                                   | [x] Selesai | f124051   | 2026-12-06 19:21 | Sesuai standar | Aman         |
| [Const Status](../../src/shared/constants/status.ts)                                         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Const Tahun](../../src/shared/constants/tahun.ts)                                           | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Const Wilcard](../../src/shared/constants/wilcard.ts)                                       | [x] Selesai | f124051   | 2026-12-06 19:21 | Sesuai standar | Aman         |
| [Hook Base URL](../../src/shared/hooks/use-base-url.ts)                                      | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Hook Use Combobox Async Search](../../src/shared/hooks/use-combobox-async-search.ts)        | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Hook File Upload](../../src/shared/hooks/use-file-upload.ts)                                | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Hook Use Form Draft](../../src/shared/hooks/use-form-draft.ts)                              | [x] Selesai | f124051   | 2026-12-06 19:22 | Sesuai standar | Aman         |
| [Hook Invalidate Queries](../../src/shared/hooks/use-invalidate-queries.ts)                  | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Hook Mobile](../../src/shared/hooks/use-mobile.ts)                                          | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Hook Pagination Query](../../src/shared/hooks/use-pagination-query.tsx)                     | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Hook Raised Shadow](../../src/shared/hooks/use-raised-shadow.ts)                            | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Hook Safe Search Params](../../src/shared/hooks/use-safe-search-params.ts)                  | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Hook Tahun](../../src/shared/hooks/use-tahun.tsx)                                           | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Lib API Client](../../src/shared/lib/api-client.ts)                                         | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Lib AWS SDK](../../src/shared/lib/aws-sdk.ts)                                               | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Lib Turf](../../src/shared/lib/turf.ts)                                                     | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Provider Intercept Route Provider](../../src/shared/providers/intercept-route-provider.tsx) | [x] Selesai | f124051   | 2026-12-06 19:22 | Sesuai standar | Aman         |
| [Root Provider](../../src/shared/providers/root-provider.tsx)                                | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Theme Provider](../../src/shared/providers/theme-provider.tsx)                              | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Action Galery](../../src/shared/server-actions/galery.ts)                                   | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Action Revalidate](../../src/shared/server-actions/revalidate.ts)                           | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Shared Global Types](../../src/shared/types/global.d.ts)                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Auto Fit Print](../../src/shared/utils/auto-fit-print.ts)                              | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Crop Image](../../src/shared/utils/crop-image.ts)                                      | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util CSS](../../src/shared/utils/css.ts)                                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Date](../../src/shared/utils/date.ts)                                                  | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Util Debounce](../../src/shared/utils/debounce.ts)                                          | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Excel](../../src/shared/utils/excel/index.ts)                                          | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Format](../../src/shared/utils/format.ts)                                              | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Util Image](../../src/shared/utils/image.ts)                                                | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util NIP](../../src/shared/utils/nip.ts)                                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Number](../../src/shared/utils/number.ts)                                              | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Util Object](../../src/shared/utils/object.ts)                                              | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Util Print CSS](../../src/shared/utils/print-css.ts)                                        | [x] Selesai | f124051   | 2026-12-06 19:58 | Sesuai standar | Aman         |
| [Util Promises](../../src/shared/utils/promises.ts)                                          | [x] Selesai | f124051   | 2026-12-06 19:24 | Sesuai standar | Aman         |
| [Util Storage](../../src/shared/utils/storage.ts)                                            | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Text](../../src/shared/utils/text.ts)                                                  | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util UA Parser](../../src/shared/utils/ua-parser.ts)                                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util UUID](../../src/shared/utils/uuid.ts)                                                  | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Validation Enum](../../src/shared/utils/validation/enum.ts)                            | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Validation Messages](../../src/shared/utils/validation/messages.ts)                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Util Zod](../../src/shared/utils/zod.ts)                                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
