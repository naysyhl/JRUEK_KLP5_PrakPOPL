"use client";

import { useRouter } from "next/navigation";

// Tombol kembali: ke halaman sebelumnya, atau ke `fallback`
// kalau halaman ini dibuka langsung (tanpa riwayat).
export default function BackLink({ fallback = "/", className = "", children }) {
  const router = useRouter();

  function kembali() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallback);
    }
  }

  return (
    <button
      type="button"
      onClick={kembali}
      className={`cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}