"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const TUJUAN = {
  PEMBELI: "/dashboard/pembeli",
  PENJUAL: "/dashboard/penjual",
};

// Tautan "rumah": ke dashboard kalau sudah login, ke beranda kalau belum.
export default function HomeLink({ className = "", children }) {
  const [href, setHref] = useState("/");

  useEffect(() => {
    let aktif = true;

    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (aktif && data?.role && TUJUAN[data.role]) {
          setHref(TUJUAN[data.role]);
        }
      })
      .catch(() => {});

    return () => {
      aktif = false;
    };
  }, []);

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}