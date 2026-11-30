
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

// Mengubah jumlah produk di keranjang.
export async function PATCH(request, { params }) {
  try {
    const session = await ambilSession();

    if (!session || session.role !== "PEMBELI") {
      return NextResponse.json(
        { message: "Silakan login sebagai pembeli." },
        { status: 401 }
      );
    }

    const { productId: productIdParam } = await params;
    const productId = Number(productIdParam);
    const body = await request.json();
    const quantity = Number(body.quantity);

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

    const cart = await prisma.cart.findUnique({
      where: {
        userId: Number(session.id),
      },
    });

    if (!cart) {
      return NextResponse.json(
        { message: "Keranjang tidak ditemukan." },
        { status: 404 }
      );
    }

        const cartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      include: {
        product: true,
      },
    });

    if (!cartItem) {
      return NextResponse.json(
        { message: "Produk tidak ada di keranjang." },
        { status: 404 }
      );
    }

    // Jumlah tidak boleh melebihi stok yang tersedia.
    if (quantity > cartItem.product.stok) {
      return NextResponse.json(
        {
          message: `Stok ${cartItem.product.nama} hanya tersisa ${cartItem.product.stok}.`,
        },
        { status: 400 }
      );
    }

    const updatedItem = await prisma.cartItem.update({
      where: {
        id: cartItem.id,
      },
      data: {
        quantity,
      },
      include: {
        product: true,
      },
    });

    
    return NextResponse.json({
      message: "Jumlah produk berhasil diperbarui.",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Gagal mengubah jumlah produk:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

// Menghapus produk dari keranjang.
export async function DELETE(request, { params }) {
  try {
    const session = await ambilSession();

    if (!session || session.role !== "PEMBELI") {
      return NextResponse.json(
        { message: "Silakan login sebagai pembeli." },
        { status: 401 }
      );
    }

    const { productId: productIdParam } = await params;
    const productId = Number(productIdParam);

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { message: "ID produk tidak valid." },
        { status: 400 }
      );
    }

    const cart = await prisma.cart.findUnique({
      where: {
        userId: Number(session.id),
      },
    });

    if (!cart) {
      return NextResponse.json(
        { message: "Keranjang tidak ditemukan." },
        { status: 404 }
      );
    }

    const cartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (!cartItem) {
      return NextResponse.json(
        { message: "Produk tidak ada di keranjang." },
        { status: 404 }
      );
    }

    await prisma.cartItem.delete({
      where: {
        id: cartItem.id,
      },
    });

    return NextResponse.json({
      message: "Produk berhasil dihapus dari keranjang.",
    });
  } catch (error) {
    console.error("Gagal menghapus produk dari keranjang:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
