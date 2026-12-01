"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SARAN = [
  "Aku pengen yang manis-manis, enaknya apa ya?",
  "Ada yang asam dan segar?",
  "Oleh-oleh khas Aceh apa saja?",
];

function rupiah(angka) {
  return "Rp" + new Intl.NumberFormat("id-ID").format(Number(angka) || 0);
}

export default function JruekAI() {
  const pathname = usePathname();
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState([]);
  const [input, setInput] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const dasarRef = useRef(null);

  useEffect(() => {
    dasarRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [pesan, memuat, galat, terbuka]);

  // Disembunyikan di halaman login dan dashboard penjual
  const disembunyikan =
    pathname === "/login" || pathname?.startsWith("/dashboard/penjual");

  if (disembunyikan) return null;

  async function kirim(teks) {
    const isi = teks.trim();
    if (!isi || memuat) return;

    const berikutnya = [...pesan, { role: "user", text: isi }];
    setPesan(berikutnya);
    setInput("");
    setGalat("");
    setMemuat(true);

    try {
      const res = await fetch("/api/ai/rekomendasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: berikutnya.map(({ role, text }) => ({ role, text })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Jruek AI sedang bermasalah");
      }

      setPesan([
        ...berikutnya,
        { role: "model", text: data.jawaban, produk: data.produk || [] },
      ]);
    } catch (err) {
      // Kembalikan pesan ke kolom input supaya bisa dikirim ulang
      setPesan(pesan);
      setInput(isi);
      setGalat(err.message || "Jruek AI sedang bermasalah");
    } finally {
      setMemuat(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    kirim(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {terbuka && (
        <div className="flex h-[32rem] max-h-[75vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-jruek-brown/15 bg-white shadow-2xl">
          {/* Header */}
          <div className="motif-anyaman-terang flex items-center justify-between bg-jruek-orange px-4 py-3 text-white">
            <div>
              <p className="font-heading text-base font-bold leading-tight">
                Jruek AI
              </p>
              <p className="text-xs text-white/85">
                Asisten rekomendasi makanan fermentasi
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTerbuka(false)}
              aria-label="Tutup Jruek AI"
              className="rounded-full p-1.5 transition hover:bg-white/20"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {/* Isi percakapan */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-jruek-cream/40 px-4 py-4">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-jruek-brown/10 bg-white px-3.5 py-2.5 text-sm text-jruek-brown">
              Halo! Aku Jruek AI. Ceritakan selera kamu (manis, asam, gurih,
              atau daerah tertentu), nanti aku rekomendasikan makanan
              fermentasi yang cocok.
            </div>

            {pesan.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SARAN.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => kirim(s)}
                    className="rounded-full border border-jruek-orange/40 bg-white px-3 py-1.5 text-left text-xs font-medium text-jruek-orange transition hover:bg-jruek-orange hover:text-white"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {pesan.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-jruek-orange px-3.5 py-2.5 text-sm text-white">
                    {m.text}
                  </div>
                </div>
              ) : (
                <div key={i} className="space-y-2">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-jruek-brown/10 bg-white px-3.5 py-2.5 text-sm text-jruek-brown">
                    {m.text}
                  </div>

                  {m.produk?.map((p) => (
                    <Link
                      key={p.id}
                      href={`/explore/${p.id}`}
                      onClick={() => setTerbuka(false)}
                      className="flex max-w-[90%] items-center gap-3 rounded-xl border border-jruek-brown/10 bg-white p-2 transition hover:border-jruek-orange hover:shadow-md"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.gambar}
                        alt={p.nama}
                        className="h-14 w-14 shrink-0 rounded-lg bg-jruek-cream object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-jruek-brown">
                          {p.nama}
                        </p>
                        <p className="truncate text-xs text-jruek-brown/70">
                          {p.daerah}
                        </p>
                        <p className="text-sm font-bold text-jruek-orange">
                          {rupiah(p.harga)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            )}

            {memuat && (
              <div className="w-fit rounded-2xl rounded-tl-sm border border-jruek-brown/10 bg-white px-3.5 py-2.5 text-sm text-jruek-brown/70">
                Jruek AI sedang mengetik...
              </div>
            )}

            {galat && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {galat}
              </p>
            )}

            <div ref={dasarRef} />
          </div>

          {/* Kolom input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-jruek-brown/10 bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={300}
              placeholder="Tanya rekomendasi..."
              className="min-w-0 flex-1 rounded-full border border-jruek-brown/20 px-4 py-2 text-sm text-jruek-brown outline-none focus:border-jruek-orange"
            />
            <button
              type="submit"
              disabled={memuat || !input.trim()}
              className="rounded-full bg-jruek-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-jruek-brown disabled:cursor-not-allowed disabled:opacity-50"
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      {/* Tombol melayang */}
      <button
        type="button"
        onClick={() => setTerbuka((v) => !v)}
        aria-label={terbuka ? "Tutup Jruek AI" : "Buka Jruek AI"}
        className="flex items-center gap-2 rounded-full bg-jruek-orange px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-jruek-brown"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z" />
        </svg>
        Jruek AI
      </button>
    </div>
  );
}
