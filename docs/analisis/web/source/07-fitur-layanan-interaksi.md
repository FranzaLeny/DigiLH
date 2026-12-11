# Analisis Kode: Fitur Layanan (Pengaduan & Program)

> **Panduan**: Ikuti prosedur di [00-panduan-eksekusi.md](./00-panduan-eksekusi.md).  
> **Cakupan**: layanan/pengaduan, layanan/program.  
> **Catatan**: Simpan file ini segera setelah selesai menganalisis 1 file kode untuk mencegah hilangnya progress jika terjadi gangguan koneksi/jaringan.

| File                                                                                                                    | Status      | Commit ID | Waktu            | Review Rules   | Potensi Bugs |
| ----------------------------------------------------------------------------------------------------------------------- | ----------- | --------- | ---------------- | -------------- | ------------ |
| [Pengaduan Actions](../../src/features/layanan/pengaduan/actions.ts)                                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Pengaduan Detail](../../src/features/layanan/pengaduan/components/common/detail.tsx)                                   | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Pengaduan Foto Bukti](../../src/features/layanan/pengaduan/components/common/foto-bukti.tsx)                           | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Pengaduan Card](../../src/features/layanan/pengaduan/components/common/pengaduan-card.tsx)                             | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Pengaduan Scan Button](../../src/features/layanan/pengaduan/components/common/scan-button.tsx)                         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Pengaduan Scan Dialog](../../src/features/layanan/pengaduan/components/common/scan-dialog.tsx)                         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Pengaduan Confirm](../../src/features/layanan/pengaduan/components/form/confirm.tsx)                              | [x] Selesai | f124051   | 2026-12-06 19:21 | Sesuai standar | Aman         |
| [Form Pengaduan Step Detail](../../src/features/layanan/pengaduan/components/form/create-steps/step-detail.tsx)         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Pengaduan Step Identitas](../../src/features/layanan/pengaduan/components/form/create-steps/step-identitas.tsx)   | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Pengaduan Step Konfirmasi](../../src/features/layanan/pengaduan/components/form/create-steps/step-konfirmasi.tsx) | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Pengaduan Step Lokasi](../../src/features/layanan/pengaduan/components/form/create-steps/step-lokasi.tsx)         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Pengaduan Step Penerima](../../src/features/layanan/pengaduan/components/form/create-steps/step-penerima.tsx)     | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Pengaduan Step Sumber](../../src/features/layanan/pengaduan/components/form/create-steps/step-sumber.tsx)         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Pengaduan Create](../../src/features/layanan/pengaduan/components/form/create.tsx)                                | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Form Pengaduan Edit](../../src/features/layanan/pengaduan/components/form/edit.tsx)                                    | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Form Pengaduan View](../../src/features/layanan/pengaduan/components/form/view.tsx)                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Pengaduan Confirm](../../src/features/layanan/pengaduan/components/page/confirm.tsx)                              | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Pengaduan Create](../../src/features/layanan/pengaduan/components/page/create.tsx)                                | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Pengaduan Edit](../../src/features/layanan/pengaduan/components/page/edit.tsx)                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Pengaduan Lapor](../../src/features/layanan/pengaduan/components/page/lapor.tsx)                                  | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Pengaduan List Card](../../src/features/layanan/pengaduan/components/page/list-card.tsx)                          | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Pengaduan List](../../src/features/layanan/pengaduan/components/page/list.tsx)                                    | [x] Selesai | f124051   | 2026-12-06 19:21 | Sesuai standar | Aman         |
| [Page Pengaduan Report](../../src/features/layanan/pengaduan/components/page/report.tsx)                                | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Pengaduan View](../../src/features/layanan/pengaduan/components/page/view.tsx)                                    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Pengaduan Constants](../../src/features/layanan/pengaduan/constants.ts)                                                | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Pengaduan Hooks](../../src/features/layanan/pengaduan/hooks.ts)                                                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Pengaduan Schema](../../src/features/layanan/pengaduan/schema.ts)                                                      | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Pengaduan Service](../../src/features/layanan/pengaduan/service.ts)                                                    | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Pengaduan Types](../../src/features/layanan/pengaduan/types.ts)                                                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Program Action](../../src/features/layanan/program/action.ts)                                                          | [x] Selesai | f124051   | 2026-12-06 19:22 | Sesuai standar | Aman         |
| [Program Card](../../src/features/layanan/program/components/common/program-card.tsx)                                   | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Program Confirm](../../src/features/layanan/program/components/form/confirm.tsx)                                  | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Form Program Create](../../src/features/layanan/program/components/form/create.tsx)                                    | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Form Program Edit](../../src/features/layanan/program/components/form/edit.tsx)                                        | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Form Program View](../../src/features/layanan/program/components/form/view.tsx)                                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Program Confirm](../../src/features/layanan/program/components/page/confirm.tsx)                                  | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Program Create](../../src/features/layanan/program/components/page/create.tsx)                                    | [x] Selesai | f124051   | 2026-12-06 19:22 | Sesuai standar | Aman         |
| [Page Program Edit](../../src/features/layanan/program/components/page/edit.tsx)                                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Program Guest Program List](../../src/features/layanan/program/components/page/guest-program-list.tsx)            | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Program List](../../src/features/layanan/program/components/page/list.tsx)                                        | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Program View](../../src/features/layanan/program/components/page/view.tsx)                                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Program Constants](../../src/features/layanan/program/constants.ts)                                                    | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Program Hooks](../../src/features/layanan/program/hooks.ts)                                                            | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Program Schema](../../src/features/layanan/program/schema.ts)                                                          | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Program Service](../../src/features/layanan/program/service.ts)                                                        | [x] Selesai | f124051   | 2026-12-06 19:22 | Sesuai standar | Aman         |
| [Program Types](../../src/features/layanan/program/types.ts)                                                            | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
