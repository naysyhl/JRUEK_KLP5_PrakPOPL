import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import { validasiProduk } from "@/lib/validasiProduk";
import { logger } from "@/lib/logger";

async function cekPemilik(params) {
  const session = await ambilSession();

  if (!session || session.role !== "PENJUAL") {
    return { error: "Hanya penjual yang boleh mengelola produk.", status: 403 };
  }

  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: { id: Number(id), sellerId: session.id },
  });

  if (!product) {
    return { error: "Produk tidak ditemukan.", status: 404 };
  }

  return { product };
}

export async function PUT(request, { params }) {
  try {
    const cek = await cekPemilik(params);

    if (cek.error) {
      return NextResponse.json(
        { message: cek.error },
        { status: cek.status }
      );
    }

    const body = await request.json();
    const { data, error } = validasiProduk(body);

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 });
    }

    const product = await prisma.product.update({
      where: { id: cek.product.id },
      data,
    });

    logger.info("Produk diubah", {
      userId: cek.product.sellerId,
      productId: product.id,
    });

    return NextResponse.json({
      message: "Produk berhasil diperbarui.",
      product,
    });
  } catch (error) {
    logger.error("Gagal mengubah produk", { error });

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const cek = await cekPemilik(params);

    if (cek.error) {
      return NextResponse.json(
        { message: cek.error },
        { status: cek.status }
      );
    }

    const sudahDipesan = await prisma.orderItem.count({
      where: { productId: cek.product.id },
    });

    if (sudahDipesan > 0) {
      return NextResponse.json(
        {
          message:
            "Produk ini sudah pernah dipesan, jadi tidak bisa dihapus. Atur stoknya jadi 0 saja.",
        },
        { status: 409 }
      );
    }

    await prisma.product.delete({ where: { id: cek.product.id } });

    logger.info("Produk dihapus", {
      userId: cek.product.sellerId,
      productId: cek.product.id,
    });

    return NextResponse.json({ message: "Produk berhasil dihapus." });
  } catch (error) {
    logger.error("Gagal menghapus produk", { error });

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}