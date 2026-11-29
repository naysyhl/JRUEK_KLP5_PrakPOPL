"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const GAMBAR_TERSEDIA = [
  "/foods/bekasam.jpg",
  "/foods/jruek-drien.jpg",
  "/foods/kecap-manis.jpg",
  "/foods/oncom.jpg",
  "/foods/peuyeum.jpg",
  "/foods/tapai-singkong.jpg",
  "/foods/tempe.jpg",
  "/foods/tempoyak.jpg",
  "/foods/tuak-nira.jpg",
];

const KATEGORI = [
  "Ikan",
  "Buah",
  "Bumbu",
  "Kedelai & Kacang",
  "Umbi",
  "Minuman",
];

const rupiah = (value) =>
  "Rp" + new Intl.NumberFormat("id-ID").format(Number(value) || 0);

export default function ProductForm({ product = null }) {
  const router = useRouter();
  const edit = Boolean(product);

  const [form, setForm] = useState({
    nama: product?.nama ?? "",
    harga: product?.harga ?? "",
    stok: product?.stok ?? "",
    daerah: product?.daerah ?? "",
    kategori: product?.kategori ?? "",
    deskripsiSingkat: product?.deskripsiSingkat ?? "",
    gambar: product?.gambar ?? "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = edit
        ? `/api/seller/products/${product.id}`
        : "/api/seller/products";

      const res = await fetch(url, {
        method: edit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal menyimpan produk.");
        setLoading(false);
        return;
      }

      router.push("/dashboard/penjual");
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
      setLoading(false);
    }
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 2 MB.");
      return;
    }

    setError("");
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
      );

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: fd }
      );

      const data = await res.json();

      if (!res.ok || !data.secure_url) {
        setError(data.error?.message || "Gagal mengunggah gambar.");
        return;
      }

      setForm((f) => ({ ...f, gambar: data.secure_url }));
    } catch {
      setError("Tidak bisa mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#632713]/15 bg-white px-4 py-3 text-sm text-[#632713] outline-none transition focus:border-[#EC6426] focus:ring-2 focus:ring-[#EC6426]/25";

  const labelClass = "mb-1.5 block text-xs font-bold text-[#632713]";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl bg-white p-6 shadow-[0_2px_12px_rgba(99,39,19,0.04)] sm:p-8"
      >
        <div>
          <label htmlFor="nama" className={labelClass}>
            Nama produk
          </label>
          <input
            id="nama"
            name="nama"
            required
            value={form.nama}
            onChange={handleChange}
            placeholder="Contoh: Jruek Drien"
            className={inputClass}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="harga" className={labelClass}>
              Harga (Rp)
            </label>
            <input
              id="harga"
              name="harga"
              type="number"
              min="1"
              required
              value={form.harga}
              onChange={handleChange}
              placeholder="25000"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="stok" className={labelClass}>
              Stok
            </label>
            <input
              id="stok"
              name="stok"
              type="number"
              min="0"
              required
              value={form.stok}
              onChange={handleChange}
              placeholder="50"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="daerah" className={labelClass}>
              Daerah asal
            </label>
            <input
              id="daerah"
              name="daerah"
              required
              value={form.daerah}
              onChange={handleChange}
              placeholder="Contoh: Aceh"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="kategori" className={labelClass}>
              Kategori
            </label>
            <input
              id="kategori"
              name="kategori"
              list="daftar-kategori"
              required
              value={form.kategori}
              onChange={handleChange}
              placeholder="Pilih atau ketik"
              className={inputClass}
            />
            <datalist id="daftar-kategori">
              {KATEGORI.map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label htmlFor="deskripsiSingkat" className={labelClass}>
            Deskripsi singkat
          </label>
          <textarea
            id="deskripsiSingkat"
            name="deskripsiSingkat"
            required
            rows={3}
            value={form.deskripsiSingkat}
            onChange={handleChange}
            placeholder="Ceritakan rasa dan asal produk ini"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="gambar" className={labelClass}>
            Gambar
          </label>

          <label className="mb-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#EC6426]/40 bg-[#FFF8F2] px-4 py-5 text-sm font-bold text-[#EC6426] transition hover:bg-[#FDE3CF]">
            {uploading ? "Mengunggah..." : "Unggah foto dari perangkat"}
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>

          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {GAMBAR_TERSEDIA.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setForm({ ...form, gambar: src })}
                className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                  form.gambar === src
                    ? "ring-[#EC6426]"
                    : "ring-transparent hover:ring-[#F8A91F]"
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          <input
            id="gambar"
            name="gambar"
            required
            value={form.gambar}
            onChange={handleChange}
            placeholder="/foods/nama-foto.jpg atau https://..."
            className={inputClass}
          />
        </div>

        {error && (
          <p className="rounded-xl bg-[#FFF0EE] px-4 py-3 text-sm font-semibold text-[#B3261E]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={loading || uploading}
            className="rounded-full bg-[#EC6426] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#632713] disabled:opacity-50"
          >
            {loading
              ? "Menyimpan..."
              : edit
                ? "Simpan perubahan"
                : "Tambah produk"}
          </button>

          <Link
            href="/dashboard/penjual"
            className="rounded-full bg-[#FDE3CF] px-7 py-3 text-sm font-bold text-[#632713] transition hover:bg-[#F8A91F]"
          >
            Batal
          </Link>
        </div>
      </form>

      {/* PREVIEW */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC6426]">
          PREVIEW
        </p>

        <article className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_rgba(99,39,19,0.12)]">
          <div className="relative aspect-square bg-[#FDE3CF]">
            {form.gambar ? (
              <img
                src={form.gambar}
                alt="Preview produk"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm font-semibold text-[#632713]/40">
                Pilih gambar
              </div>
            )}
          </div>

          <div className="p-4">
            <p className="truncate text-[11px] text-[#632713]/50">
              {form.daerah || "Daerah"} · {form.kategori || "Kategori"}
            </p>

            <h3 className="mt-1 truncate text-base font-bold">
              {form.nama || "Nama produk"}
            </h3>

            <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#632713]/60">
              {form.deskripsiSingkat || "Deskripsi produk akan tampil di sini."}
            </p>

            <div className="mt-3 flex items-center justify-between">
              <p className="text-lg font-extrabold">{rupiah(form.harga)}</p>
              <p className="text-[11px] font-semibold text-[#632713]/55">
                Stok {form.stok || 0}
              </p>
            </div>
          </div>
        </article>
      </aside>
    </div>
  );
}