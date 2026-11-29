"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton({ className = "" }) {
  const router = useRouter();

  async function keluar() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={keluar}
      className={
        className ||
        "rounded-full bg-jruek-brown px-5 py-2.5 text-sm font-bold text-jruek-cream transition hover:bg-jruek-orange"
      }
    >
      Keluar
    </button>
  );
}