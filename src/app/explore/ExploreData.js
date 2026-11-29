
"use client";

import { useEffect, useState } from "react";
import ExploreCatalog from "@/components/ExploreCatalog";

export default function ExploreData() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Gagal mengambil data produk.");
        }

        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error("Gagal mengambil produk:", err);
        setError("Produk gagal dimuat. Silakan coba lagi.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  if (loading) {
    return <p className="mt-8 text-center text-jruek-brown">Memuat produk...</p>;
  }

  if (error) {
    return <p className="mt-8 text-center text-red-600">{error}</p>;
  }

  return <ExploreCatalog products={products} />;
}
