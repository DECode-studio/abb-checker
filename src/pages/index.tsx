"use client";

import { ChangeEvent, useMemo, useRef, useState } from "react";

interface AlignmentResult {
  file: string;
  aligned: boolean;
  alignment: number;
}

export default function Home() {
  const [results, setResults] = useState<AlignmentResult[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>("");
  const [isChecking, setIsChecking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedFile(file.name);
    setIsChecking(true);
    setErrorMessage(null);
    setResults([]);

    try {
      const form = new FormData();
      form.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Gagal mengunggah file.");
      }

      setResults(payload.results ?? []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan, silakan coba lagi.";
      setErrorMessage(message);
    } finally {
      setIsChecking(false);
    }
  }

  const summary = useMemo(() => {
    const alignedCount = results.filter((item) => item.aligned).length;
    return {
      total: results.length,
      aligned: alignedCount,
      unaligned: results.length - alignedCount,
    };
  }, [results]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-16">
        <header className="space-y-4 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white/70">
            16KB Ready
          </p>
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold leading-tight text-white md:text-4xl">
              Android 16KB Page Size Checker
            </h1>
            <p className="text-base text-white/70 md:text-lg">
              Validasi dengan cepat apakah native library di dalam AAB sudah memiliki alignment
              16KB sesuai ketentuan Android 15 & 16. Unggah bundle kamu dan dapatkan hasilnya
              seketika.
            </p>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-white/10 bg-linear-to-br from-white/5 to-white/0 p-8 shadow-[0_25px_70px_-30px_rgba(15,118,255,0.6)]">
            <input
              ref={inputRef}
              id="aab-upload"
              name="file"
              type="file"
              accept=".aab"
              className="sr-only"
              onChange={handleUpload}
            />
            <label
              htmlFor="aab-upload"
              className="flex h-full cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-blue-400/40 bg-white/5 p-8 text-center transition hover:border-blue-400 hover:bg-white/10"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/20 text-3xl text-blue-300">
                📦
              </div>
              <div>
                <p className="text-lg font-semibold text-white">Seret & letakkan atau pilih file</p>
                <p className="text-sm text-white/60">Hanya mendukung file Android App Bundle (.aab)</p>
              </div>
              <div className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/70">
                {selectedFile ? selectedFile : "Belum ada file yang dipilih"}
              </div>
            </label>
            <button
              type="button"
              disabled={isChecking}
              onClick={() => inputRef.current?.click()}
              className="mt-6 w-full rounded-full bg-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isChecking ? "Memproses..." : "Unggah dan Periksa"}
            </button>
            {errorMessage && (
              <p className="mt-4 rounded-2xl bg-red-500/10 p-4 text-sm text-red-200">
                {errorMessage}
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 mt-10 lg:mt-0">
            <p className="text-sm font-semibold text-white/70">Langkah cepat</p>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-blue-400" />
                Unggah file AAB hasil build terbaru dari aplikasi kamu.
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-blue-400" />
                Sistem mengekstrak native library (.so) yang ditemukan di dalam bundle.
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-blue-400" />
                Kami membaca ELF header dan memastikan nilai <code className="rounded bg-white/10 px-1">p_align</code> minimal
                16KB.
              </li>
            </ul>
            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/50 p-4 text-sm text-white/70">
              Pastikan untuk membangun ulang native library menggunakan toolchain terbaru agar hasil
              lebih akurat.
            </div>
          </div>
        </section>

        <section className="space-y-6 lg:mt-10">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
              <span className="text-lg font-semibold text-white">{summary.total}</span> file
              dianalisis
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              <span className="text-lg font-semibold text-white">{summary.aligned}</span> sudah 16KB
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              <span className="text-lg font-semibold text-white">{summary.unaligned}</span> perlu
              perhatian
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/40">
            <div className="grid grid-cols-3 border-b border-white/5 bg-white/5 text-xs font-semibold uppercase tracking-wide text-white/70">
              <p className="px-4 py-3">File</p>
              <p className="px-4 py-3 text-center">Alignment</p>
              <p className="px-4 py-3 text-center">Status</p>
            </div>
            {results.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-white/60">
                Belum ada hasil. Unggah file AAB untuk mulai memeriksa native library.
              </div>
            ) : (
              <ul className="divide-y divide-white/5">
                {results.map((result) => (
                  <li key={result.file} className="grid grid-cols-3 items-center px-4 py-4 text-sm">
                    <p className="truncate font-medium text-white">{result.file}</p>
                    <p className="text-center text-white/80">{result.alignment.toLocaleString("id-ID")} bytes</p>
                    <p className="text-center">
                      {result.aligned ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          Aligned
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-200">
                          <span className="h-2 w-2 rounded-full bg-rose-400" />
                          Minim 4KB
                        </span>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
