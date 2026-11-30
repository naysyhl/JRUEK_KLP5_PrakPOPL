
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

export const dynamic = "force-dynamic";

// Mengambil pesanan yang berisi produk milik penjual yang sedang login.
export async function GET() {
  try {
    const session = await ambilSession();

    if (!session) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    if (session.role !== "PENJUAL") {
      return NextResponse.json(
        { message: "Akses hanya untuk penjual." },
        { status: 403 }
      );
    }

    const sellerId = Number(session.id);

    if (!Number.isSafeInteger(sellerId) || sellerId <= 0) {
      return NextResponse.json(
        { message: "Data akun penjual tidak valid." },
        { status: 400 }
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: {
              sellerId,
            },
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            email: true,
          },
        },
        items: {
          where: {
            product: {
              sellerId,
            },
          },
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
    console.error("Gagal mengambil pesanan penjual:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data pesanan masuk." },
      { status: 500 }
    );
  }
}
