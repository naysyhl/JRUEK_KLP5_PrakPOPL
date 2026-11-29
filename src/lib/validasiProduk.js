export function validasiProduk(body) {
  const data = {
    nama: String(body.nama ?? "").trim(),
    harga: Number(body.harga),
    daerah: String(body.daerah ?? "").trim(),
    kategori: String(body.kategori ?? "").trim(),
    deskripsiSingkat: String(body.deskripsiSingkat ?? "").trim(),
    gambar: String(body.gambar ?? "").trim(),
    stok: Number(body.stok),
  };

  if (
    !data.nama ||
    !data.daerah ||
    !data.kategori ||
    !data.deskripsiSingkat ||
    !data.gambar
  ) {
    return { error: "Semua kolom wajib diisi." };
  }

  if (!Number.isInteger(data.harga) || data.harga <= 0) {
    return { error: "Harga harus angka bulat lebih dari 0." };
  }

  if (!Number.isInteger(data.stok) || data.stok < 0) {
    return { error: "Stok harus angka bulat 0 atau lebih." };
  }

  return { data };
}