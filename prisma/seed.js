const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const products = [
  { nama: "Bekasam", harga: 35000, daerah: "Sumatera Selatan", kategori: "Ikan", deskripsiSingkat: "Ikan air tawar fermentasi dengan nasi dan garam.", gambar: "/foods/bekasam.jpg" },
  { nama: "Jruek Drien", harga: 25000, daerah: "Aceh", kategori: "Buah", deskripsiSingkat: "Fermentasi durian khas Aceh dengan cita rasa asam dan khas.", gambar: "/foods/jruek-drien.jpg" },
  { nama: "Kecap Manis", harga: 20000, daerah: "Jawa", kategori: "Bumbu", deskripsiSingkat: "Bumbu hasil fermentasi kedelai dengan rasa manis dan gurih.", gambar: "/foods/kecap-manis.jpg" },
  { nama: "Oncom", harga: 15000, daerah: "Jawa Barat", kategori: "Kedelai & Kacang", deskripsiSingkat: "Makanan fermentasi berbahan ampas tahu atau kacang.", gambar: "/foods/oncom.jpg" },
  { nama: "Peuyeum", harga: 18000, daerah: "Jawa Barat", kategori: "Umbi", deskripsiSingkat: "Singkong fermentasi dengan rasa manis dan tekstur lembut.", gambar: "/foods/peuyeum.jpg" },
  { nama: "Tapai Singkong", harga: 15000, daerah: "Jawa", kategori: "Umbi", deskripsiSingkat: "Singkong yang difermentasi hingga menghasilkan rasa manis dan sedikit asam.", gambar: "/foods/tapai-singkong.jpg" },
  { nama: "Tempe", harga: 12000, daerah: "Jawa", kategori: "Kedelai & Kacang", deskripsiSingkat: "Kedelai yang difermentasi menggunakan kapang hingga menjadi tempe.", gambar: "/foods/tempe.jpg" },
  { nama: "Tempoyak", harga: 30000, daerah: "Sumatera", kategori: "Buah", deskripsiSingkat: "Durian fermentasi dengan rasa asam gurih yang khas.", gambar: "/foods/tempoyak.jpg" },
  { nama: "Tuak Nira", harga: 25000, daerah: "Nusantara", kategori: "Minuman", deskripsiSingkat: "Minuman hasil fermentasi alami dari nira.", gambar: "/foods/tuak-nira.jpg" },
];

async function main() {
  const password = await bcrypt.hash("penjual123", 10);

  const seller = await prisma.user.upsert({
    where: { email: "penjual@jruek.com" },
    update: {},
    create: {
      nama: "Penjual Demo",
      email: "penjual@jruek.com",
      password,
      role: "PENJUAL",
    },
  });

  await prisma.product.deleteMany();

  await prisma.product.createMany({
    data: products.map((p) => ({ ...p, stok: 50, sellerId: seller.id })),
  });

  console.log("Seed selesai: 1 penjual dan", products.length, "produk");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());