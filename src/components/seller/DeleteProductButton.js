"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteProductButton({ id, nama }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function hapus() {
    const yakin = window.confirm(
      `Hapus produk "${nama}"? Tindakan ini tidak bisa dibatalkan.`
    );

    if (!yakin) return;

    setLoading(true);

    try {
      const res = await fetch(`/api/seller/products/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "Gagal menghapus produk.");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      alert("Tidak bisa terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={hapus}
      disabled={loading}
      className="flex-1 rounded-full bg-[#FFF0EE] px-4 py-2 text-xs font-bold text-[#B3261E] transition hover:bg-[#B3261E] hover:text-white disabled:opacity-50"
    >
      {loading ? "Menghapus..." : "Hapus"}
    </button>
  );
}