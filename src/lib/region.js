// Mengelompokkan nama daerah produk ke salah satu wilayah.
// Dipakai di halaman /region dan dashboard pembeli.
export function tentukanRegion(daerah) {
  const d = String(daerah ?? "").toLowerCase();

  if (d.includes("aceh")) return "aceh";
  if (d.includes("sumatera") || d.includes("sumatra")) return "sumatra";
  if (d.includes("jawa")) return "jawa";

  return "lainnya";
}