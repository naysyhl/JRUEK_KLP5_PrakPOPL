
"use client";

import Link from "next/link";
import BackLink from "@/components/BackLink";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Mengambil data keranjang untuk pertama kali.
  useEffect(() => {
    let active = true;

    async function loadCart() {
      try {
        const response = await fetch("/api/cart", {
          cache: "no-store",
        });

        if (response.status === 401) {
          window.location.href = "/login";
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Gagal mengambil keranjang.");
        }

        if (active) {
          setItems(data.items || []);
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

    loadCart();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil ulang data keranjang setelah perubahan.
  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/cart", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil keranjang.");
      }

      setItems(data.items || []);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Mengubah jumlah produk.
  async function updateQuantity(productId, quantity) {
    if (quantity < 1) return;

    try {
      setProcessingId(productId);
      setError("");

      const response = await fetch(`/api/cart/items/${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengubah jumlah produk.");
      }

      await fetchCart();
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setProcessingId(null);
    }
  }

  // Menghapus produk dari keranjang.
  async function removeItem(productId) {
    try {
      setProcessingId(productId);
      setError("");

      const response = await fetch(`/api/cart/items/${productId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus produk.");
      }

      await fetchCart();
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setProcessingId(null);
    }
  }

  // Menghitung jumlah seluruh barang.
  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Menghitung total harga.
  const totalPrice = items.reduce(
    (total, item) =>
      total + Number(item.product.harga) * item.quantity,
    0
  );

  // Format harga ke Rupiah.
  function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F4F0] px-6 py-16 text-center">
        <p className="text-[#632713]">Memuat keranjang...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4F0] px-5 py-12 text-[#632713]">
      <div className="mx-auto max-w-6xl">
        <BackLink
          fallback="/dashboard/pembeli"
          className="text-sm font-medium text-[#EC6426] hover:underline"
        >
          ← Kembali
        </BackLink>

        <div className="mb-8 mt-6">
          <h1 className="text-3xl font-bold">Keranjang Belanja</h1>
          <p className="mt-2 text-sm text-[#8B6658]">
            Periksa kembali produk pilihanmu sebelum checkout.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-100 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-[#F1D8C8] bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-semibold">
              Keranjang masih kosong
            </h2>

            <p className="mt-2 text-sm text-[#8B6658]">
              Yuk, temukan produk fermentasi favoritmu!
            </p>

            <Link
              href="/explore"
              className="mt-6 inline-block rounded-xl bg-[#EC6426] px-6 py-3 font-semibold text-white hover:bg-[#D9511C]"
            >
              Jelajahi Produk
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              {items.map((item) => {
                const product = item.product;
                const isProcessing = processingId === product.id;

                return (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#F1D8C8] bg-white p-5 sm:flex-row"
                  >
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-[#FDE3CF] sm:w-28">
                      {product.gambar ? (
                        <Image
                          src={product.gambar}
                          alt={product.nama}
                          fill
                          sizes="(min-width: 640px) 112px, 100vw"
                          className="object-cover"
                        />
                      ) : (
                        
                        <div className="flex h-full items-center justify-center text-sm text-[#8B6658]">
                          Tidak ada gambar
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div>
                        <h2 className="font-semibold">{product.nama}</h2>

                        <p className="mt-1 text-sm text-[#8B6658]">
                          {product.daerah}
                        </p>

                        <p className="mt-2 font-semibold text-[#EC6426]">
                          {formatRupiah(Number(product.harga))}
                        </p>

                        <p className="mt-1 text-xs text-[#8B6658]">
                          {product.stok > 0
                            ? `Stok tersedia: ${product.stok}`
                            : "Stok habis"}
                        </p>

                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={isProcessing || item.quantity <= 1}
                            onClick={() =>
                              updateQuantity(product.id, item.quantity - 1)
                            }
                            className="h-9 w-9 rounded-lg border border-[#E8C7B5] disabled:opacity-40"
                          >
                            −
                          </button>

                          <span className="min-w-5 text-center font-semibold">
                            {item.quantity}
                          </span>

                                                    <button
                            type="button"
                            disabled={isProcessing || item.quantity >= product.stok}
                            onClick={() =>
                              updateQuantity(product.id, item.quantity + 1)
                            }
                            className="h-9 w-9 rounded-lg border border-[#E8C7B5] disabled:opacity-40"
                          >
                            +
                          </button>


                        </div>

                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => removeItem(product.id)}
                          className="text-sm font-medium text-red-600 hover:underline disabled:opacity-40"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="h-fit rounded-2xl border border-[#F1D8C8] bg-white p-6">
              <h2 className="text-lg font-bold">Ringkasan Belanja</h2>

              <div className="mt-5 flex justify-between text-sm">
                <span>Jumlah produk</span>
                <span>{totalItems} barang</span>
              </div>

              <div className="mt-4 flex justify-between gap-4 text-sm">
                <span>Total harga</span>
                <span className="font-semibold">
                  {formatRupiah(totalPrice)}
                </span>
              </div>

              <div className="my-5 border-t border-[#F1D8C8]" />

              <div className="flex justify-between gap-4 font-bold">
                <span>Total</span>
                <span className="text-[#EC6426]">
                  {formatRupiah(totalPrice)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="mt-6 block w-full rounded-xl bg-[#EC6426] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#D9511C]"
              >
                Lanjut ke Checkout
              </Link>

              <p className="mt-3 text-center text-xs text-[#8B6658]">
                Periksa kembali alamat dan produk sebelum membuat pesanan.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
