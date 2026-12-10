# Dashboard Pusat Analisis Proyek (Lestari v2)

Direktori ini memuat seluruh sistem checklist analisis modular untuk **Kode Sumber (Backend)** dan **Dokumentasi API**, menggantikan file tunggal besar sebelumnya agar proses audit dapat dieksekusi secara bertahap, terisolasi, dan tahan terhadap gangguan koneksi jaringan.

## 📂 Struktur Analisis Modular

```
analisis/
├── README.md               <-- Halaman ini (Overview & Navigasi Utama)
├── source/                 <-- Analisis Kode Sumber (15 File Batch, ~501 File Kode)
│   ├── README.md           <-- Master Tracker Source Code
│   ├── 00-panduan-eksekusi.md
│   └── 01-core s.d. 15-entry
└── documentation/          <-- Analisis Dokumentasi API (4 File Batch, 74 File Docs)
    ├── README.md           <-- Master Tracker Dokumentasi
    ├── 00-panduan-eksekusi.md
    └── 01-docs s.d. 04-docs
```

## 📊 Matriks Progres Proyek

| Kategori Analisis       | Direktori                                              | Total File | Selesai | Revisi | Belum | Status Keseluruhan |
| :---------------------- | :----------------------------------------------------- | :--------: | :-----: | :----: | :---: | :----------------: |
| **Kode Sumber Backend** | [`analisis/source/`](./source/README.md)               |    499     |   498   |   1    |   0   |      99.8% ⚠️      |
| **Dokumentasi API**     | [`analisis/documentation/`](./documentation/README.md) |     69     |   69    |   0    |   0   |     100.0% ✅      |
| **TOTAL KESELURUHAN**   | -                                                      |  **568**   | **567** | **1**  | **0** |     **99.8%**      |

---

## ⚡ Prinsip Kerja & Ketahanan Gangguan (Resilience)

1. **Analisis Per Batch**: Setiap AI agent hanya membuka 1 file batch spesifik berukuran kecil (~15-55 baris).
2. **Immediate Save**: Update baris Markdown dilakukan segera setelah menganalisis 1 file (jangan menunda hingga akhir batch).
3. **Smart Resume**: Jika terjadi koneksi putus, browser reload, atau pergantian turn, sesi berikutnya cukup membuka `README.md` dan melanjutkan baris yang berstatus `[ ] Belum` pada batch aktif.
