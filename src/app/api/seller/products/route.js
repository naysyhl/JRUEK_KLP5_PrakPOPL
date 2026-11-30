import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import { validasiProduk } from "@/lib/validasiProduk";
import { logger } from "@/lib/logger";

export async function POST(request) {
  try {
    const session = await ambilSession();

    if (!session || session.role !== "PENJUAL") {
      return NextResponse.json(
        { message: "Hanya penjual yang boleh menambah produk." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { data, error } = validasiProduk(body);

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: { ...data, sellerId: session.id },
    });

    logger.info("Produk ditambahkan", {
      userId: session.id,
      productId: product.id,
    });

    return NextResponse.json(
      { message: "Produk berhasil ditambahkan.", product },
      { status: 201 }
    );
  } catch (error) {
    logger.error("Gagal menambah produk", { error });

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}