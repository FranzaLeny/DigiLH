# Analisis Kode: Fitur Layanan (Berita & Dokumen Publik)

> **Panduan**: Ikuti prosedur di [00-panduan-eksekusi.md](./00-panduan-eksekusi.md).  
> **Cakupan**: layanan/berita, layanan/dokumen-publik.  
> **Catatan**: Simpan file ini segera setelah selesai menganalisis 1 file kode untuk mencegah hilangnya progress jika terjadi gangguan koneksi/jaringan.

| File                                                                                                                 | Status      | Commit ID | Waktu            | Review Rules   | Potensi Bugs |
| -------------------------------------------------------------------------------------------------------------------- | ----------- | --------- | ---------------- | -------------- | ------------ |
| [Berita Actions](../../src/features/layanan/berita/actions.ts)                                                       | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Berita Card](../../src/features/layanan/berita/components/common/berita-card.tsx)                                   | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Berita Generate AI Dialog](../../src/features/layanan/berita/components/common/generate-ai-dialog.tsx)              | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Berita Image Crop Dialog](../../src/features/layanan/berita/components/common/image-crop-dialog.tsx)                | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Berita Kategori Select](../../src/features/layanan/berita/components/common/kategori-select.tsx)                    | [x] Selesai | f124051   | 2026-12-06 18:22 | Sesuai standar | Aman         |
| [Berita Thumbnail Upload](../../src/features/layanan/berita/components/common/thumbnail-upload.tsx)                  | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Berita Tiptap Editor](../../src/features/layanan/berita/components/common/tiptap-editor.tsx)                        | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Berita Confirm](../../src/features/layanan/berita/components/form/confirm.tsx)                                 | [x] Selesai | f124051   | 2026-12-06 18:24 | Sesuai standar | Aman         |
| [Form Berita Kategori](../../src/features/layanan/berita/components/form/kategori-form.tsx)                          | [x] Selesai | f124051   | 2026-12-06 18:24 | Sesuai standar | Aman         |
| [Form Berita Upsert](../../src/features/layanan/berita/components/form/upsert.tsx)                                   | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Berita Confirm](../../src/features/layanan/berita/components/page/confirm.tsx)                                 | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Berita Create](../../src/features/layanan/berita/components/page/create.tsx)                                   | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Berita Edit](../../src/features/layanan/berita/components/page/edit.tsx)                                       | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Berita Guest News Detail](../../src/features/layanan/berita/components/page/guest-news-detail.tsx)             | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Berita Guest News List](../../src/features/layanan/berita/components/page/guest-news-list.tsx)                 | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Berita Kategori Create](../../src/features/layanan/berita/components/page/kategori-create.tsx)                 | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Berita List](../../src/features/layanan/berita/components/page/list.tsx)                                       | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Berita View](../../src/features/layanan/berita/components/page/view.tsx)                                       | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Berita Constants](../../src/features/layanan/berita/constants.ts)                                                   | [x] Selesai | f124051   | 2026-12-06 18:21 | Sesuai standar | Aman         |
| [Berita Hooks](../../src/features/layanan/berita/hooks.ts)                                                           | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Berita Schema](../../src/features/layanan/berita/schema.ts)                                                         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Berita Service](../../src/features/layanan/berita/service.ts)                                                       | [x] Selesai | f124051   | 2026-12-06 18:21 | Sesuai standar | Aman         |
| [Berita Types](../../src/features/layanan/berita/types.ts)                                                           | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Dokumen Publik Action](../../src/features/layanan/dokumen-publik/actions.ts)                                        | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Dokumen Publik Kategori Select](../../src/features/layanan/dokumen-publik/components/common/kategori-select.tsx)    | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Form Dokumen Publik Confirm](../../src/features/layanan/dokumen-publik/components/form/confirm.tsx)                 | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Form Dokumen Publik Create](../../src/features/layanan/dokumen-publik/components/form/create.tsx)                   | [x] Selesai | f124051   | 2026-12-06 18:29 | Sesuai standar | Aman         |
| [Form Dokumen Publik Edit](../../src/features/layanan/dokumen-publik/components/form/edit.tsx)                       | [x] Selesai | f124051   | 2026-12-06 18:29 | Sesuai standar | Aman         |
| [Form Dokumen Publik Kategori Create](../../src/features/layanan/dokumen-publik/components/form/kategori-create.tsx) | [x] Selesai | f124051   | 2026-12-06 18:29 | Sesuai standar | Aman         |
| [Form Dokumen Publik View](../../src/features/layanan/dokumen-publik/components/form/view.tsx)                       | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Dokumen Publik Confirm](../../src/features/layanan/dokumen-publik/components/page/confirm.tsx)                 | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Dokumen Publik Create](../../src/features/layanan/dokumen-publik/components/page/create.tsx)                   | [x] Selesai | f124051   | 2026-12-06 18:30 | Sesuai standar | Aman         |
| [Page Dokumen Publik Edit](../../src/features/layanan/dokumen-publik/components/page/edit.tsx)                       | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Page Dokumen Publik Guest Documents](../../src/features/layanan/dokumen-publik/components/page/guest-documents.tsx) | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Page Dokumen Publik Kategori Create](../../src/features/layanan/dokumen-publik/components/page/kategori-create.tsx) | [x] Selesai | f124051   | 2026-12-06 18:31 | Sesuai standar | Aman         |
| [Page Dokumen Publik List](../../src/features/layanan/dokumen-publik/components/page/list.tsx)                       | [x] Selesai | f124051   | 2026-12-06 18:31 | Sesuai standar | Aman         |
| [Page Dokumen Publik View](../../src/features/layanan/dokumen-publik/components/page/view.tsx)                       | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Dokumen Publik Constants](../../src/features/layanan/dokumen-publik/constants.ts)                                   | [x] Selesai | f124051   | 2026-12-06 20:52 | Sesuai standar | Aman         |
| [Dokumen Publik Hooks](../../src/features/layanan/dokumen-publik/hooks.ts)                                           | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Dokumen Publik Schema](../../src/features/layanan/dokumen-publik/schema.ts)                                         | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
| [Dokumen Publik Service](../../src/features/layanan/dokumen-publik/service.ts)                                       | [x] Selesai | f124051   | 2026-12-06 18:27 | Sesuai standar | Aman         |
| [Dokumen Publik Types](../../src/features/layanan/dokumen-publik/types.ts)                                           | [x] Selesai | f124051   | 2026-12-06 19:20 | Sesuai standar | Aman         |
