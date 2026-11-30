
import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

export const dynamic = "force-dynamic";

// Mengambil riwayat pesanan milik pembeli yang sedang login.
export async function GET() {
  try {
    const session = await ambilSession();

    if (!session) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    if (session.role !== "PEMBELI") {
      return NextResponse.json(
        { message: "Akses hanya untuk pembeli." },
        { status: 403 }
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        userId: Number(session.id),
      },
      include: {
        items: {
          orderBy: {
            id: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Gagal mengambil pesanan:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data pesanan." },
      { status: 500 }
    );
  }
}

// Membuat pesanan berdasarkan isi keranjang pembeli.
export async function POST(request) {
  try {
    const session = await ambilSession();

    if (!session) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    if (session.role !== "PEMBELI") {
      return NextResponse.json(
        { message: "Akses hanya untuk pembeli." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const namaPenerima = body.namaPenerima?.trim();
    const noHp = body.noHp?.trim();
    const alamat = body.alamat?.trim();
    const catatan = body.catatan?.trim() || null;

    if (!namaPenerima || !noHp || !alamat) {
      return NextResponse.json(
        { message: "Nama penerima, nomor HP, dan alamat wajib diisi." },
        { status: 400 }
      );
    }

    if (
      namaPenerima.length > 100 ||
      noHp.length > 30 ||
      alamat.length > 500 ||
      (catatan && catatan.length > 500)
    ) {
      return NextResponse.json(
        { message: "Ada data checkout yang terlalu panjang." },
        { status: 400 }
      );
    }

    const userId = Number(session.id);

    const kode =
      `JRK-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

    const order = await prisma.$transaction(async (tx) => {
      // Ambil keranjang beserta data produk terbaru dari database.
      const cart = await tx.cart.findUnique({
        where: {
          userId,
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("KERANJANG_KOSONG");
      }

      // Periksa stok dan hitung total menggunakan harga database.
      let totalHarga = 0;

      for (const item of cart.items) {
        if (item.quantity <= 0 || item.product.stok < item.quantity) {
          throw new Error(`STOK_TIDAK_CUKUP:${item.product.nama}`);
        }

        totalHarga += item.product.harga * item.quantity;
      }

      if (!Number.isSafeInteger(totalHarga)) {
        throw new Error("TOTAL_TIDAK_VALID");
      }

      // Kurangi stok dengan pemeriksaan ulang agar tidak melebihi stok tersedia.
      for (const item of cart.items) {
        const hasilUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            stok: {
              gte: item.quantity,
            },
          },
          data: {
            stok: {
              decrement: item.quantity,
            },
          },
        });

        if (hasilUpdate.count !== 1) {
          throw new Error(`STOK_TIDAK_CUKUP:${item.product.nama}`);
        }
      }

      // Simpan pesanan dan snapshot produk.
      const pesananBaru = await tx.order.create({
        data: {
          kode,
          userId,
          namaPenerima,
          noHp,
          alamat,
          catatan,
          totalHarga,
          status: "MENUNGGU",
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              namaProduk: item.product.nama,
              daerah: item.product.daerah,
              gambar: item.product.gambar,
              harga: item.product.harga,
              quantity: item.quantity,
              subtotal: item.product.harga * item.quantity,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      // Kosongkan keranjang setelah pesanan berhasil dibuat.
      await tx.cartItem.deleteMany({
        where: {
          cartId: cart.id,
        },
      });

      return pesananBaru;
    });

    return NextResponse.json(
      {
        message: "Pesanan berhasil dibuat.",
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Gagal membuat pesanan:", error);

    if (error.message === "KERANJANG_KOSONG") {
      return NextResponse.json(
        { message: "Keranjang belanja masih kosong." },
        { status: 400 }
      );
    }

    if (error.message.startsWith("STOK_TIDAK_CUKUP:")) {
      const namaProduk = error.message.split(":")[1];

      return NextResponse.json(
        { message: `Stok produk ${namaProduk} tidak mencukupi.` },
        { status: 400 }
      );
    }

    if (error.message === "TOTAL_TIDAK_VALID") {
      return NextResponse.json(
        { message: "Total pesanan tidak valid." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Terjadi kesalahan saat membuat pesanan." },
      { status: 500 }
    );
  }
}
