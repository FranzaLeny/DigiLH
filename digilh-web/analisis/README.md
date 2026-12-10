# Dashboard Pusat Analisis Proyek (Lestari v2 — Frontend)

Direktori ini memuat sistem checklist analisis modular untuk **Kode Sumber Frontend**, menggantikan file tunggal besar sebelumnya agar proses audit dapat dieksekusi secara bertahap, terisolasi, dan tahan terhadap gangguan koneksi jaringan.

## 📂 Struktur Analisis Modular

```
analisis/
├── README.md               <-- Halaman ini (Overview & Navigasi Utama)
└── source/                 <-- Analisis Kode Sumber (29 File Batch, 1309 File Kode)
    ├── README.md           <-- Master Tracker Source Code
    ├── 00-panduan-eksekusi.md
    └── 01-core-pondasi s.d. 29-app-layanan-lab
```

## 📊 Matriks Progres Proyek

| Kategori Analisis        | Direktori                                | Total File | Selesai  | Revisi | Belum |           Status Keseluruhan            |
| :----------------------- | :--------------------------------------- | :--------: | :------: | :----: | :---: | :-------------------------------------: |
| **Kode Sumber Frontend** | [`analisis/source/`](./source/README.md) |    1309    |   1309   |   0    |   0   |   100.0% Teranalisis (100.0% Selesai)   |
| **TOTAL KESELURUHAN**    | -                                        |  **1309**  | **1309** | **0**  | **0** | **100.0% Teranalisis (100.0% Selesai)** |

---

## ⚡ Prinsip Kerja & Ketahanan Gangguan (Resilience)

1. **Analisis Per Batch**: Setiap AI agent hanya membuka 1 file batch spesifik berukuran kecil (~30-66 baris).
2. **Immediate Save**: Update baris Markdown dilakukan segera setelah menganalisis 1 file (jangan menunda hingga akhir batch).
3. **Smart Resume**: Jika terjadi koneksi putus, reload, atau pergantian turn, sesi berikutnya cukup membuka `source/README.md` dan melanjutkan baris yang berstatus `[ ] Belum` pada batch aktif.
