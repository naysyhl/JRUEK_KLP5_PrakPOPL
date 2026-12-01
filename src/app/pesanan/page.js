
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";

const statusLabel = {
  MENUNGGU: "Menunggu",
  DIPROSES: "Diproses",
  DIKIRIM: "Dikirim",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

const statusStyle = {
  MENUNGGU: "bg-yellow-100 text-yellow-800",
  DIPROSES: "bg-blue-100 text-blue-800",
  DIKIRIM: "bg-purple-100 text-purple-800",
  SELESAI: "bg-green-100 text-green-800",
  DIBATALKAN: "bg-red-100 text-red-800",
};

export default function PesananPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function ambilPesanan() {
      try {
        const response = await fetch("/api/orders", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Gagal mengambil pesanan.");
        }

        setOrders(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    ambilPesanan();
  }, []);

  return (
    <main className="min-h-screen bg-[#F7F4F0] px-4 py-10 text-[#632713]">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard/pembeli"
          className="text-sm font-semibold hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold">Pesanan Saya</h1>
          <p className="mt-2 text-sm text-[#8A6859]">
            Pantau status dan riwayat belanja produk Jruek kamu.
          </p>
        </div>

        {loading ? (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center">
            Memuat riwayat pesanan...
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-bold">
              Belum ada pesanan
            </h2>
            <p className="mt-2 text-sm text-[#8A6859]">
              Pesanan yang kamu buat akan muncul di halaman ini.
            </p>
            <Link
              href="/explore"
              className="mt-6 inline-block rounded-xl bg-[#EC6426] px-6 py-3 font-semibold text-white"
            >
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F1E5DC] pb-4">
                  <div>
                    <p className="text-xs text-[#8A6859]">
                      Kode Pesanan
                    </p>
                    <h2 className="mt-1 font-bold">{order.kode}</h2>
                    <p className="mt-1 text-xs text-[#8A6859]">
                      {new Date(order.createdAt).toLocaleString("id-ID", {
                        dateStyle: "long",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                      statusStyle[order.status] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {statusLabel[order.status] || order.status}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.gambar ? (
                          <Image
                            src={item.gambar}
                            alt={item.namaProduk}
                            width={64}
                            height={64}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#FDE3CF] text-xs">
                            Jruek
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate font-semibold">
                            {item.namaProduk}
                          </p>
                          <p className="mt-1 text-xs text-[#8A6859]">
                            {item.quantity} × Rp{" "}
                            {Number(item.harga).toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>

                      <p className="shrink-0 text-sm font-semibold">
                        Rp {Number(item.subtotal).toLocaleString("id-ID")}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E5DC] pt-4">
                  <div>
                    <p className="text-xs text-[#8A6859]">
                      Total Pesanan
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#EC6426]">
                      Rp {Number(order.totalHarga).toLocaleString("id-ID")}
                    </p>
                  </div>

                  <Link
                    href={`/order-success?kode=${encodeURIComponent(order.kode)}`}
                    className="rounded-xl border border-[#E8D7CC] px-4 py-2.5 text-sm font-semibold transition hover:bg-[#F7F4F0]"
                  >
                    Detail Pesanan
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
