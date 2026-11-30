
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Memeriksa session pengguna yang sedang login.
    const session = await ambilSession();

    if (!session || session.role !== "PEMBELI") {
      return NextResponse.json(
        { message: "Silakan login sebagai pembeli." },
        { status: 401 }
      );
    }

    // Mengambil keranjang milik pembeli beserta detail produknya.
    const cart = await prisma.cart.findUnique({
      where: {
        userId: Number(session.id),
      },
      include: {
        items: {
          include: {
            product: true,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    // Jika pembeli belum memiliki keranjang.
    if (!cart) {
      return NextResponse.json({
        id: null,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      });
    }

    // Menghitung jumlah barang dan total harga.
    const totalItems = cart.items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const totalPrice = cart.items.reduce(
      (total, item) => total + item.quantity * item.product.harga,
      0
    );

    return NextResponse.json({
      id: cart.id,
      items: cart.items,
      totalItems,
      totalPrice,
    });
  } catch (error) {
    console.error("Gagal mengambil keranjang:", error);

    return NextResponse.json(
      { message: "Gagal mengambil keranjang." },
      { status: 500 }
    );
  }
}
