
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const statusLabel = {
  MENUNGGU: "Menunggu",
  DIPROSES: "Diproses",
  DIKIRIM: "Dikirim",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

export default function OrderSuccessPage() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function ambilPesanan() {
      try {
        const params = new URLSearchParams(window.location.search);
        const kode = params.get("kode");

        if (!kode) {
          throw new Error("Kode pesanan tidak ditemukan.");
        }

        const response = await fetch("/api/orders", {
          cache: "no-store",
        });

        const orders = await response.json();

        if (!response.ok) {
          throw new Error(
            orders.message || "Gagal mengambil data pesanan."
          );
        }

        const pesananDitemukan = orders.find(
          (item) => item.kode === kode
        );

        if (!pesananDitemukan) {
          throw new Error("Pesanan tidak ditemukan.");
        }

        setOrder(pesananDitemukan);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    ambilPesanan();
  }, []);

  // Format tanggal dan waktu checkout menggunakan zona WIB.
  const formatTanggal = (tanggal) => {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    }).format(new Date(tanggal));
  };

  const formatWaktu = (tanggal) => {
    return (
      new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(new Date(tanggal)) + " WIB"
    );
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F4F0] text-[#632713]">
        Memuat detail pesanan...
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F4F0] px-4 text-center text-[#632713]">
        <h1 className="text-2xl font-bold">
          Pesanan tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[#8A6859]">
          {error || "Silakan periksa kembali pesananmu."}
        </p>
        <Link
          href="/dashboard/pembeli"
          className="mt-6 rounded-xl bg-[#EC6426] px-6 py-3 font-semibold text-white"
        >
          Kembali ke Dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4F0] px-4 py-12 text-[#632713]">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
          ✓
        </div>

        <h1 className="mt-6 text-3xl font-bold">
          Pesanan Berhasil Dibuat!
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#8A6859]">
          Terima kasih sudah berbelanja di Jruek. Pesananmu sudah
          tersimpan dan sedang menunggu konfirmasi penjual.
        </p>

        <div className="mt-8 rounded-2xl bg-[#F7F4F0] p-5 text-left">
          <div className="flex justify-between gap-3">
            <span className="text-sm text-[#8A6859]">
              Kode Pesanan
            </span>
            <span className="text-right font-bold">
              {order.kode}
            </span>
          </div>

          <div className="mt-4 flex justify-between gap-3">
            <span className="text-sm text-[#8A6859]">
              Tanggal Pesanan
            </span>
            <span className="text-right font-semibold">
              {formatTanggal(order.createdAt)}
            </span>
          </div>

          <div className="mt-4 flex justify-between gap-3">
            <span className="text-sm text-[#8A6859]">
              Waktu Checkout
            </span>
            <span className="text-right font-semibold">
              {formatWaktu(order.createdAt)}
            </span>
          </div>

          <div className="mt-4 flex justify-between gap-3">
            <span className="text-sm text-[#8A6859]">
              Status
            </span>
            <span className="font-semibold">
              {statusLabel[order.status] || order.status}
            </span>
          </div>

          <div className="mt-4 flex justify-between gap-3">
            <span className="text-sm text-[#8A6859]">
              Penerima
            </span>
            <span className="text-right font-semibold">
              {order.namaPenerima}
            </span>
          </div>

          <div className="mt-4 flex justify-between gap-3">
            <span className="text-sm text-[#8A6859]">
              Total Pembayaran
            </span>
            <span className="font-bold text-[#EC6426]">
              Rp {Number(order.totalHarga).toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="mt-6 text-left">
          <h2 className="font-bold">Produk yang dipesan</h2>

          <div className="mt-3 space-y-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-4 border-b border-[#F1E5DC] pb-3"
              >
                <div>
                  <p className="font-semibold">{item.namaProduk}</p>
                  <p className="mt-1 text-sm text-[#8A6859]">
                    {item.quantity} × Rp{" "}
                    {Number(item.harga).toLocaleString("id-ID")}
                  </p>
                </div>

                <p className="shrink-0 font-semibold">
                  Rp {Number(item.subtotal).toLocaleString("id-ID")}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/pesanan"
            className="rounded-xl bg-[#EC6426] px-5 py-3 font-bold text-white transition hover:bg-[#D9531B]"
          >
            Lihat Pesanan
          </Link>

          <Link
            href="/explore"
            className="rounded-xl border border-[#E8D7CC] px-5 py-3 font-bold text-[#632713] transition hover:bg-[#F7F4F0]"
          >
            Belanja Lagi
          </Link>
        </div>
      </div>
    </main>
  );
}
