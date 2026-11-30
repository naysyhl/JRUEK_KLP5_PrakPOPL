"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfilForm({ profil }) {
  const router = useRouter();

  const [form, setForm] = useState({
    nama: profil.nama ?? "",
    namaToko: profil.namaToko ?? "",
    noHp: profil.noHp ?? "",
    alamat: profil.alamat ?? "",
  });

  const [error, setError] = useState("");
  const [sukses, setSukses] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSukses("");
    setLoading(true);

    try {
      const res = await fetch("/api/seller/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal menyimpan profil.");
        return;
      }

      setSukses("Profil berhasil disimpan.");
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#632713]/15 bg-white px-4 py-3 text-sm text-[#632713] outline-none transition focus:border-[#EC6426] focus:ring-2 focus:ring-[#EC6426]/25";

  const labelClass = "mb-1.5 block text-xs font-bold text-[#632713]";

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-5 rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(99,39,19,0.04)] sm:p-8"
    >
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC6426]">
          INFO TOKO
        </p>
        <h2 className="mt-1 text-xl font-extrabold">Ubah profil</h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="nama" className={labelClass}>
            Nama lengkap
          </label>
          <input
            id="nama"
            name="nama"
            required
            maxLength={80}
            value={form.nama}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="namaToko" className={labelClass}>
            Nama toko
          </label>
          <input
            id="namaToko"
            name="namaToko"
            maxLength={80}
            value={form.namaToko}
            onChange={handleChange}
            placeholder="Contoh: Dapur Kak Jruek"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="noHp" className={labelClass}>
          Nomor HP
        </label>
        <input
          id="noHp"
          name="noHp"
          type="tel"
          value={form.noHp}
          onChange={handleChange}
          placeholder="081234567890"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="alamat" className={labelClass}>
          Alamat toko
        </label>
        <textarea
          id="alamat"
          name="alamat"
          rows={3}
          maxLength={300}
          value={form.alamat}
          onChange={handleChange}
          placeholder="Jl. ..., Kota"
          className={inputClass}
        />
      </div>

      {error && (
        <p className="rounded-xl bg-[#FFF0EE] px-4 py-3 text-sm font-semibold text-[#B3261E]">
          {error}
        </p>
      )}

      {sukses && (
        <p className="rounded-xl bg-[#E3F4E6] px-4 py-3 text-sm font-semibold text-[#2E7D32]">
          {sukses}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-[#EC6426] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#632713] disabled:opacity-50"
      >
        {loading ? "Menyimpan..." : "Simpan profil"}
      </button>
    </form>
  );
}