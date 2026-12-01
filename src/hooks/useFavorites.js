"use client";

import { useCallback, useEffect, useState } from "react";

// Hook bersama untuk membaca dan mengubah favorit dari database.
export default function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState([]);

  useEffect(() => {
    let dibatalkan = false;

    async function muatFavorit() {
      try {
        const response = await fetch("/api/favorites", {
          cache: "no-store",
        });

        // Belum login sebagai pembeli: favorit dibiarkan kosong.
        if (!response.ok) return;

        const data = await response.json();

        if (!dibatalkan) {
          setFavoriteIds(data.productIds || []);
        }
      } catch (error) {
        console.error("Gagal mengambil favorit:", error);
      }
    }

    muatFavorit();

    return () => {
      dibatalkan = true;
    };
  }, []);

  const toggleFavorite = useCallback(async (productId) => {
    const id = Number(productId);

    const balik = (current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];

    // Ubah tampilan dulu supaya terasa cepat.
    setFavoriteIds(balik);

    try {
      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id }),
      });

      if (response.status === 401) {
        setFavoriteIds(balik);
        window.location.href = "/login";
        return;
      }

      if (!response.ok) throw new Error("Gagal mengubah favorit.");

      const data = await response.json();
      setFavoriteIds(data.productIds || []);
    } catch (error) {
      console.error(error);
      // Kembalikan tampilan jika gagal disimpan.
      setFavoriteIds(balik);
    }
  }, []);

  return { favoriteIds, toggleFavorite };
}