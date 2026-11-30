
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque, Figtree } from "next/font/google";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
});

function formatRupiah(nominal) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal || 0);
}

function formatTanggal(tanggal) {
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(new Date(tanggal)) + " WIB"
  );
}

function labelStatus(status) {
  const labels = {
    MENUNGGU: "Menunggu",
    DIPROSES: "Diproses",
    DIKIRIM: "Dikirim",
    SELESAI: "Selesai",
    DIBATALKAN: "Dibatalkan",
  };

  return labels[status] || status;
}

const TRANSISI_STATUS = {
  MENUNGGU: ["DIPROSES", "DIBATALKAN"],
  DIPROSES: ["DIKIRIM", "DIBATALKAN"],
  DIKIRIM: ["SELESAI"],
  SELESAI: [],
  DIBATALKAN: [],
};

export default function PesananPenjual() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pesan, setPesan] = useState("");
  const [updatingItemId, setUpdatingItemId] = useState(null);

  // Mengambil data pesanan saat halaman pertama kali dibuka.
  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const response = await fetch("/api/seller/orders", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Gagal mengambil pesanan.");
        }

        if (active) {
          setOrders(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Terjadi kesalahan.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  // Mengubah status produk pesanan.
  async function ubahStatus(itemId, status) {
    setUpdatingItemId(itemId);
    setPesan("");
    setError("");

    try {
      const response = await fetch(`/api/seller/orders/${itemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Gagal memperbarui status produk."
        );
      }

      setOrders((ordersSebelumnya) =>
        ordersSebelumnya.map((order) => {
          if (order.id !== data.item.orderId) {
            return order;
          }

          return {
            ...order,
            status: data.order.status,
            items: order.items.map((item) =>
              item.id === data.item.id
                ? { ...item, status: data.item.status }
                : item
            ),
          };
        })
      );

      setPesan("Status produk berhasil diperbarui.");
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setUpdatingItemId(null);
    }
  }

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen bg-[#FFF9F3] font-[var(--font-body)] text-[#632713]`}
    >
      <header className="border-b border-[#632713]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/dashboard/penjual"
            className="font-[var(--font-display)] text-2xl font-extrabold text-[#632713]"
          >
            JRUEK<span className="text-[#EC6426]">.</span>
          </Link>

          <nav className="flex items-center gap-3 text-sm font-semibold">
            <Link
              href="/dashboard/penjual"
              className="rounded-full px-4 py-2 hover:bg-[#FDE3CF]"
            >
              Produk
            </Link>

            <span className="rounded-full bg-[#632713] px-4 py-2 text-[#FDE3CF]">
              Pesanan
            </span>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-[#EC6426]">
            Dashboard Penjual
          </p>

          <h1 className="font-[var(--font-display)] text-3xl font-extrabold md:text-4xl">
            Pesanan Masuk
          </h1>

          <p className="mt-2 text-sm text-[#632713]/60">
            Kelola status setiap produk yang dipesan pembeli.
          </p>
        </div>

        {pesan && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {pesan}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && (
          <div className="rounded-3xl border border-[#632713]/10 bg-white p-10 text-center">
            Memuat pesanan...
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-3xl border border-[#632713]/10 bg-white px-6 py-16 text-center">
            <div className="mb-4 text-5xl">📦</div>

            <h2 className="font-[var(--font-display)] text-xl font-bold">
              Belum Ada Pesanan
            </h2>

            <p className="mt-2 text-sm text-[#632713]/60">
              Pesanan yang berisi produkmu akan muncul di sini.
            </p>

            <Link
              href="/dashboard/penjual"
              className="mt-6 inline-block rounded-full bg-[#632713] px-6 py-3 text-sm font-bold text-white hover:bg-[#EC6426]"
            >
              Kembali ke Produk
            </Link>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-6">
            <p className="text-sm font-semibold text-[#632713]/60">
              {orders.length} pesanan ditemukan
            </p>

            {orders.map((order) => {
              const subtotalPenjual = order.items.reduce(
                (total, item) => total + item.subtotal,
                0
              );

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-3xl border border-[#632713]/10 bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#632713]/10 bg-[#FDE3CF]/40 px-6 py-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#632713]/50">
                        Kode Pesanan
                      </p>

                      <h2 className="mt-1 font-[var(--font-display)] text-lg font-extrabold">
                        {order.kode}
                      </h2>

                      <p className="mt-1 text-xs text-[#632713]/60">
                        {formatTanggal(order.createdAt)}
                      </p>
                    </div>

                    <span className="rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#EC6426]">
                      Status pesanan: {labelStatus(order.status)}
                    </span>
                  </div>

                  <div className="grid gap-6 p-6 md:grid-cols-2">
                    <div>
                      <h3 className="mb-3 font-bold">
                        Informasi Pembeli
                      </h3>

                      <p className="text-sm font-semibold">
                        {order.namaPenerima}
                      </p>

                      <p className="mt-1 text-sm text-[#632713]/60">
                        {order.noHp}
                      </p>

                      <p className="mt-2 text-sm leading-relaxed text-[#632713]/70">
                        {order.alamat}
                      </p>

                      {order.catatan && (
                        <div className="mt-4 rounded-xl bg-[#FFF9F3] p-3">
                          <p className="text-xs font-bold text-[#EC6426]">
                            Catatan Pembeli
                          </p>

                          <p className="mt-1 text-sm">
                            {order.catatan}
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="mb-3 font-bold">
                        Produk yang Dipesan
                      </h3>

                      <div className="space-y-5">
                        {order.items.map((item) => {
                          const pilihanStatus =
                            TRANSISI_STATUS[item.status] || [];

                          return (
                            <div
                              key={item.id}
                              className="flex gap-3 border-b border-[#632713]/10 pb-5 last:border-0 last:pb-0"
                            >
                              <img
                                src={item.gambar}
                                alt={item.namaProduk}
                                className="h-16 w-16 rounded-xl bg-[#FDE3CF] object-cover"
                              />

                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold">
                                  {item.namaProduk}
                                </p>

                                <p className="mt-1 text-xs text-[#632713]/50">
                                  {item.daerah}
                                </p>

                                <p className="mt-1 text-sm">
                                  {item.quantity} x{" "}
                                  {formatRupiah(item.harga)}
                                </p>

                                <p className="mt-1 text-sm font-bold text-[#EC6426]">
                                  {formatRupiah(item.subtotal)}
                                </p>

                                <div className="mt-3">
                                  <p className="mb-1 text-xs font-bold text-[#632713]/60">
                                    Status produk
                                  </p>

                                  <select
                                    value={item.status}
                                    disabled={
                                      updatingItemId === item.id ||
                                      pilihanStatus.length === 0
                                    }
                                    onChange={(event) =>
                                      ubahStatus(item.id, event.target.value)
                                    }
                                    className="w-full rounded-xl border border-[#632713]/20 bg-[#FFF9F3] px-3 py-2 text-sm font-semibold outline-none focus:border-[#EC6426] disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    <option value={item.status}>
                                      {labelStatus(item.status)}
                                    </option>

                                    {pilihanStatus.map((status) => (
                                      <option key={status} value={status}>
                                        {labelStatus(status)}
                                      </option>
                                    ))}
                                  </select>

                                  {updatingItemId === item.id && (
                                    <p className="mt-1 text-xs text-[#EC6426]">
                                      Memperbarui status...
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#632713]/10 px-6 py-5">
                    <p className="text-sm font-semibold text-[#632713]/60">
                      Subtotal produk milikmu
                    </p>

                    <p className="font-[var(--font-display)] text-xl font-extrabold text-[#EC6426]">
                      {formatRupiah(subtotalPenjual)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
