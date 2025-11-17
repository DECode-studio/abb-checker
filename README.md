## Android 16KB Page Size Checker

Web app untuk memeriksa apakah native library di dalam Android App Bundle (AAB) sudah memakai page size 16KB seperti persyaratan Android 15/16. Unggah file `.aab`, aplikasi akan mengekstrak seluruh berkas `.so`, membaca ELF header, dan menampilkan status alignment secara interaktif.

![UI screenshot](./public/preview.png) <!-- (opsional, hapus baris ini bila tidak ada preview) -->

## Tech Stack

- [Next.js 16 (Pages Router)](https://nextjs.org/) + React 19
- [Tailwind CSS v4](https://tailwindcss.com/) untuk styling
- [`formidable`](https://www.npmjs.com/package/formidable) untuk mem-parsing upload multipart di API route
- [`unzipper`](https://www.npmjs.com/package/unzipper) untuk ekstraksi AAB
- TypeScript end-to-end

## Prasyarat

- Node.js 18.18+ atau 20+ (mengikuti requirement Next.js 16)
- [pnpm](https://pnpm.io/) 8+ (disarankan, karena lockfile menggunakan pnpm)

## Menjalankan Secara Lokal

1. **Install dependencies**
   ```bash
   pnpm install
   ```
2. **Jalankan server development**
   ```bash
   pnpm dev
   ```
3. Buka [http://localhost:3000](http://localhost:3000) di browser.

Server dev otomatis me-recompile saat ada perubahan pada `src/pages` atau `src/app`.

## Cara Menggunakan

1. Bangun AAB terbaru dari aplikasi Android kamu.
2. Buka halaman utama dan tekan tombol **“Unggah dan Periksa”**.
3. Pilih file `.aab`.
4. Hasil pemeriksaan muncul dalam tabel, meliputi:
   - Path relatif `.so`
   - Nilai alignment (byte)
   - Status apakah sudah memenuhi 16KB atau masih 4KB

## API Route

- **Endpoint**: `POST /api/upload`
- **Body**: multipart/form-data dengan field `file` (berisi file `.aab`)
- **Response**:

  ```json
  {
    "results": [
      {
        "file": "base/lib/arm64-v8a/libnative-lib.so",
        "aligned": true,
        "alignment": 16384
      }
    ]
  }
  ```

Jika tidak ditemukan berkas `.so`, endpoint tetap mengembalikan status 200 dengan `results: []` dan pesan singkat. Error akan dikirim dengan status 4xx/5xx.

## Struktur Proyek

```
src/
├─ pages/
│  ├─ index.tsx        # UI utama checker
│  └─ api/upload.ts    # API route upload AAB (formidable + unzipper)
├─ lib/
│  └─ parseElf.ts      # Fungsi membaca ELF header dan memeriksa alignment
└─ styles/globals.css  # Tailwind dan styling global
```

## Skrip yang Tersedia

```bash
pnpm dev    # menjalankan Next.js dev server
pnpm build  # membuat build produksi
pnpm start  # menjalankan server produksi lokal (setelah build)
pnpm lint   # menjalankan ESLint
```

## Catatan Tambahan

- File upload diproses di server, disimpan sementara di direktori sementara OS, lalu dihapus otomatis setelah selesai.
- Pastikan ukuran AAB tidak melebihi limit default Next.js (sekitar 4MB). Jika diperlukan, atur batasan via konfigurasi `formidable`.
- Tailwind CSS v4 menggunakan file `globals.css` dengan `@import "tailwindcss";`, jadi tidak ada `tailwind.config.js`.

## Lisensi

Silakan gunakan atau modifikasi sesuai kebutuhan internal tim. Jika ingin mempublikasikan, tambahkan informasi lisensi yang relevan di bagian ini.
