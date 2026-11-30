
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function CheckoutPage() {
  const [cart, setCart] = useState(null);
  const [namaPenerima, setNamaPenerima] = useState("");
  const [noHp, setNoHp] = useState("");
  const [alamat, setAlamat] = useState("");
  const [catatan, setCatatan] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function ambilKeranjang() {
      try {
        const response = await fetch("/api/cart", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Gagal mengambil keranjang.");
        }

        setCart(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    ambilKeranjang();
  }, []);

  async function handleCheckout(event) {
    event.preventDefault();
    setError("");

    if (!cart?.items?.length) {
      setError("Keranjang belanja masih kosong.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          namaPenerima,
          noHp,
          alamat,
          catatan,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Checkout gagal.");
      }

      window.location.href = `/order-success?kode=${encodeURIComponent(
        data.order.kode
      )}`;
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FFF9F3] p-8 text-center text-[#632713]">
        Memuat keranjang...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3] px-4 py-10 text-[#632713]">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/cart"
          className="text-sm font-semibold hover:underline"
        >
          ← Kembali ke Keranjang
        </Link>

        <h1 className="mt-6 text-3xl font-bold">
          Checkout
        </h1>

        <p className="mt-2 text-sm text-[#8A6859]">
          Lengkapi informasi pengiriman untuk menyelesaikan pesananmu.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!cart?.items?.length ? (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold">
              Keranjang masih kosong
            </h2>
            <p className="mt-2 text-sm text-[#8A6859]">
              Tambahkan produk sebelum melakukan checkout.
            </p>
            <Link
              href="/explore"
              className="mt-5 inline-block rounded-xl bg-[#EC6426] px-6 py-3 font-semibold text-white"
            >
              Jelajahi Produk
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
            <form
              onSubmit={handleCheckout}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold">
                Informasi Pengiriman
              </h2>

              <label className="mt-6 block text-sm font-semibold">
                Nama Penerima
              </label>
              <input
                required
                maxLength={100}
                value={namaPenerima}
                onChange={(e) => setNamaPenerima(e.target.value)}
                placeholder="Nama lengkap penerima"
                className="mt-2 w-full rounded-xl border border-[#E8D7CC] px-4 py-3 outline-none focus:border-[#EC6426]"
              />

              <label className="mt-5 block text-sm font-semibold">
                Nomor HP
              </label>
              <input
                required
                type="tel"
                maxLength={30}
                value={noHp}
                onChange={(e) => setNoHp(e.target.value)}
                placeholder="Contoh: 08xxxxxxxxxx"
                className="mt-2 w-full rounded-xl border border-[#E8D7CC] px-4 py-3 outline-none focus:border-[#EC6426]"
              />

              <label className="mt-5 block text-sm font-semibold">
                Alamat Lengkap
              </label>
              <textarea
                required
                maxLength={500}
                rows={4}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Masukkan alamat pengiriman lengkap"
                className="mt-2 w-full rounded-xl border border-[#E8D7CC] px-4 py-3 outline-none focus:border-[#EC6426]"
              />

              <label className="mt-5 block text-sm font-semibold">
                Catatan (Opsional)
              </label>
              <textarea
                maxLength={500}
                rows={3}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Catatan tambahan untuk penjual"
                className="mt-2 w-full rounded-xl border border-[#E8D7CC] px-4 py-3 outline-none focus:border-[#EC6426]"
              />

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 w-full rounded-xl bg-[#EC6426] px-6 py-3 font-bold text-white transition hover:bg-[#D9531B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Memproses..." : "Buat Pesanan"}
              </button>
            </form>

            <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">
                Ringkasan Pesanan
              </h2>

              <div className="mt-5 space-y-4">
                {cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4 border-b border-[#F1E5DC] pb-4"
                  >
                    <div>
                      <p className="font-semibold">
                        {item.product.nama}
                      </p>
                      <p className="mt-1 text-sm text-[#8A6859]">
                        {item.quantity} × Rp{" "}
                        {Number(item.product.harga).toLocaleString("id-ID")}
                      </p>
                    </div>

                    <p className="shrink-0 font-semibold">
                      Rp{" "}
                      {(
                        item.quantity * Number(item.product.harga)
                      ).toLocaleString("id-ID")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>
                  Rp {Number(cart.totalPrice).toLocaleString("id-ID")}
                </span>
              </div>

              <p className="mt-3 text-xs text-[#8A6859]">
                Total dihitung ulang oleh server berdasarkan harga
                produk yang tersimpan di database.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
