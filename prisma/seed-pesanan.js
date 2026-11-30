const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const penjual = await prisma.user.findUnique({
    where: { email: "penjual@jruek.com" },
  });

  if (!penjual) {
    throw new Error("Akun penjual demo belum ada. Jalankan seed dulu.");
  }

  const produk = await prisma.product.findMany({
    where: { sellerId: penjual.id },
    orderBy: { id: "asc" },
    take: 4,
  });

  if (produk.length < 4) {
    throw new Error("Butuh minimal 4 produk milik penjual demo.");
  }

  const password = await bcrypt.hash("pembeli123", 10);

  const pembeli = await prisma.user.upsert({
    where: { email: "pembeli@jruek.com" },
    update: {},
    create: {
      nama: "Pembeli Demo",
      email: "pembeli@jruek.com",
      password,
      role: "PEMBELI",
    },
  });

  await prisma.order.deleteMany({
    where: { kode: { startsWith: "JRK-TEST-" } },
  });

  const contoh = [
    {
      kode: "JRK-TEST-001",
      status: "MENUNGGU",
      items: [
        { p: produk[0], qty: 2, status: "MENUNGGU" },
        { p: produk[1], qty: 1, status: "MENUNGGU" },
      ],
    },
    {
      kode: "JRK-TEST-002",
      status: "DIPROSES",
      items: [{ p: produk[2], qty: 3, status: "DIPROSES" }],
    },
    {
      kode: "JRK-TEST-003",
      status: "DIKIRIM",
      items: [{ p: produk[3], qty: 1, status: "DIKIRIM" }],
    },
    {
      kode: "JRK-TEST-004",
      status: "SELESAI",
      items: [{ p: produk[0], qty: 1, status: "SELESAI" }],
    },
  ];

  for (const o of contoh) {
    const items = o.items.map(({ p, qty, status }) => ({
      productId: p.id,
      namaProduk: p.nama,
      daerah: p.daerah,
      gambar: p.gambar,
      harga: p.harga,
      quantity: qty,
      subtotal: p.harga * qty,
      status,
    }));

    await prisma.order.create({
      data: {
        kode: o.kode,
        userId: pembeli.id,
        namaPenerima: "Pembeli Demo",
        noHp: "081234567890",
        alamat: "Jl. Contoh No. 1, Banda Aceh",
        catatan: "Data contoh untuk pengujian",
        totalHarga: items.reduce((sum, i) => sum + i.subtotal, 0),
        status: o.status,
        items: { create: items },
      },
    });
  }

  console.log("Pesanan contoh dibuat: 4 pesanan");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());