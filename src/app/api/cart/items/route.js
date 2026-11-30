
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

export async function POST(request) {
  try {
    // Memastikan pengguna sudah login sebagai pembeli.
    const session = await ambilSession();

    if (!session || session.role !== "PEMBELI") {
      return NextResponse.json(
        { message: "Silakan login sebagai pembeli." },
        { status: 401 }
      );
    }

    // Mengambil data produk dan jumlah dari request.
    const body = await request.json();
    const productId = Number(body.productId);
    const quantity = Number(body.quantity ?? 1);

    // Memvalidasi ID produk dan jumlah barang.
    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return NextResponse.json(
        { message: "ID produk atau jumlah barang tidak valid." },
        { status: 400 }
      );
    }

    // Memastikan produk tersedia di database.
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    // Membuat keranjang jika pembeli belum memilikinya.
    const cart = await prisma.cart.upsert({
      where: {
        userId: Number(session.id),
      },
      update: {},
      create: {
        userId: Number(session.id),
      },
    });

    // Menambahkan produk atau memperbarui jumlahnya.
    const cartItem = await prisma.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      update: {
        quantity: {
          increment: quantity,
        },
      },
      create: {
        cartId: cart.id,
        productId,
        quantity,
      },
      include: {
        product: true,
      },
    });



    return NextResponse.json(
      {
        message: "Produk berhasil ditambahkan ke keranjang.",
        item: cartItem,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Gagal menambahkan produk ke keranjang:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
