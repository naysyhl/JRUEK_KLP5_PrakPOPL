
"use client";

import Link from "next/link";
import HomeLink from "@/components/HomeLink";
import BackLink from "@/components/BackLink";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import useFavorites from "@/hooks/useFavorites";

export default function ProductDetailPage() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Gagal mengambil data produk.");
        }

        const data = await response.json();

        const selectedProduct = data.find(
          (item) => item.id === Number(id)
        );

        setProduct(selectedProduct || null);
      } catch (err) {
        console.error("Gagal mengambil produk:", err);
        setError("Gagal memuat produk. Silakan coba lagi.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchProduct();
    }
  }, [id]);

  if (loading) {
    return (
      	<main className="min-h-screen bg-[#F7F4F0] px-6 py-20 text-center text-jruek-brown">
        Memuat detail produk...
      </main>
    );
  }

  if (error) {
    return (
      	<main className="min-h-screen bg-[#F7F4F0] px-6 py-20 text-center">
        <p className="text-red-600">{error}</p>
        <Link href="/explore" className="mt-6 inline-block text-jruek-orange">
          Kembali ke Explore
        </Link>
      </main>
    );
  }

  if (!product) {
    return (
      	<main className="min-h-screen bg-[#F7F4F0] px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-heading text-4xl font-bold text-jruek-brown">
            Produk tidak ditemukan
          </h1>

          <p className="mt-3 text-jruek-brown/70">
            Produk yang kamu cari tidak tersedia.
          </p>

          <Link
            href="/explore"
            className="mt-6 inline-block rounded-full bg-jruek-orange px-6 py-3 font-semibold text-white"
          >
            Kembali ke Explore
          </Link>
        </div>
      </main>
    );
  }

  return <ProductDetail product={product} />;
}

function ProductDetail({ product }) {
  const [jumlah, setJumlah] = useState(1);
  const { favoriteIds, toggleFavorite } = useFavorites();
  const isFavorite = favoriteIds.includes(Number(product.id));
  const [addedToCart, setAddedToCart] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartError, setCartError] = useState("");

  const stokHabis = Number(product.stok) <= 0;

  function tambahJumlah() {
    setJumlah((prev) => Math.min(Number(product.stok), prev + 1));
  }

  function kurangiJumlah() {
    setJumlah((prev) => Math.max(1, prev - 1));
  }

  // Mengirim produk ke API agar disimpan di database Neon.
  async function tambahKeKeranjang() {
    try {
      setAddingToCart(true);
      setCartError("");
      setAddedToCart(false);

      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: jumlah,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Gagal menambahkan produk ke keranjang."
        );
      }

      setAddedToCart(true);
    } catch (error) {
      console.error("Gagal menambahkan produk ke keranjang:", error);
      setCartError(error.message || "Terjadi kesalahan.");
    } finally {
      setAddingToCart(false);
    }
  }

  return (
    	<main className="min-h-screen bg-[#F7F4F0]">
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <div className="flex flex-wrap items-center gap-2 text-sm text-jruek-brown/60">
          <HomeLink className="hover:text-jruek-orange">
            Home
          </HomeLink>

          <span>/</span>

          <Link href="/explore" className="hover:text-jruek-orange">
            Explore
          </Link>

          <span>/</span>

          <span className="text-jruek-brown">
            {product.nama}
          </span>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="aspect-square w-full">
              <img
                src={product.gambar}
                alt={product.nama}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-jruek-orange/10 px-4 py-2 text-sm font-semibold text-jruek-orange">
                {product.kategori}
              </span>

              <span className="text-sm text-jruek-brown/60">
                {product.daerah}
              </span>
            </div>

            <h1 className="font-heading text-5xl font-bold text-jruek-brown">
              {product.nama}
            </h1>

            <p className="mt-5 text-3xl font-bold text-jruek-orange">
              Rp {Number(product.harga).toLocaleString("id-ID")}
            </p>

            <p className="mt-5 leading-7 text-jruek-brown/75">
              {product.deskripsiSingkat}
            </p>

            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              className="mt-6 flex w-fit items-center gap-2 text-sm font-semibold text-jruek-brown"
            >
              <span className="text-2xl">
                {isFavorite ? "♥" : "♡"}
              </span>

              {isFavorite
                ? "Ditambahkan ke favorit"
                : "Tambah ke favorit"}
            </button>

            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold text-jruek-brown">
                Jumlah
              </p>

              <div className="flex w-fit items-center overflow-hidden rounded-full border border-jruek-brown/20 bg-white">
                <button
                  type="button"
                  onClick={kurangiJumlah}
                  className="px-5 py-3 text-lg hover:bg-jruek-cream"
                >
                  −
                </button>

                <span className="min-w-12 text-center font-semibold text-jruek-brown">
                  {jumlah}
                </span>

                <button
                  type="button"
                  onClick={tambahJumlah}
                  disabled={stokHabis || jumlah >= Number(product.stok)}
                  className="px-5 py-3 text-lg hover:bg-jruek-cream disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
                
              </div>
            </div>
            
             <p className="mt-3 text-sm text-jruek-brown/60">
              {stokHabis ? "Stok sedang habis" : `Stok tersedia: ${product.stok}`}
            </p>

            {cartError && (
              <p className="mt-4 text-sm text-red-600">
                {cartError}
              </p>
            )}

            {addedToCart && (
              <p className="mt-4 text-sm font-semibold text-green-700">
                ✓ Produk berhasil ditambahkan ke keranjang!
                {" "}
                <Link href="/cart" className="underline">
                  Lihat Keranjang
                </Link>
              </p>
            )}

            <button
              type="button"
              onClick={tambahKeKeranjang}
              disabled={addingToCart || stokHabis}
              className="mt-6 rounded-full bg-jruek-orange px-7 py-4 font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {stokHabis
                ? "Stok Habis"
                : addingToCart
                  ? "Menambahkan..."
                  : addedToCart
                    ? "✓ Berhasil ditambahkan"
                    : "Tambah ke Keranjang"}
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-jruek-orange">
              Cerita Produk
            </p>

            <h2 className="mt-3 font-heading text-4xl font-bold text-jruek-brown">
              Cerita di balik {product.nama}
            </h2>

            <p className="mt-6 leading-8 text-jruek-brown/75">
              {product.deskripsiSingkat}
            </p>

            <p className="mt-4 leading-8 text-jruek-brown/75">
              {product.nama} merupakan salah satu produk
              fermentasi yang berasal dari {product.daerah}.
              Setiap daerah memiliki cara dan karakteristik
              fermentasi yang berbeda sehingga menghasilkan
              cita rasa yang khas.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <InfoCard title="Asal Daerah" value={product.daerah} />

          <InfoCard title="Kategori" value={product.kategori} />

          <InfoCard
            title="Harga"
            value={`Rp ${Number(product.harga).toLocaleString("id-ID")}`}
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <BackLink
          fallback="/explore"
          className="inline-flex rounded-full border border-jruek-brown/20 px-6 py-3 font-semibold text-jruek-brown transition hover:bg-white"
        >
          ← Kembali
        </BackLink>
      </section>
    </main>
  );
}

function InfoCard({ title, value }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <p className="text-sm text-jruek-brown/60">
        {title}
      </p>

      <p className="mt-2 text-xl font-bold text-jruek-brown">
        {value}
      </p>
    </div>
  );
}
