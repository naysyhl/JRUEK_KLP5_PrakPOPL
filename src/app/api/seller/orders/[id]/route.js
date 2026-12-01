
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const TRANSISI_STATUS = {
  MENUNGGU: ["DIPROSES", "DIBATALKAN"],
  DIPROSES: ["DIKIRIM", "DIBATALKAN"],
  DIKIRIM: ["SELESAI"],
  SELESAI: [],
  DIBATALKAN: [],
};

// Menghitung status keseluruhan berdasarkan status setiap produk.
function hitungStatusPesanan(statusItems) {
  if (statusItems.every((status) => status === "DIBATALKAN")) {
    return "DIBATALKAN";
  }

  if (statusItems.includes("MENUNGGU")) return "MENUNGGU";
  if (statusItems.includes("DIPROSES")) return "DIPROSES";
  if (statusItems.includes("DIKIRIM")) return "DIKIRIM";

  // Jika ada produk selesai dan ada yang dibatalkan,
  // pesanan dianggap selesai sebagian.
  if (statusItems.includes("SELESAI")) return "SELESAI";

  return "DIBATALKAN";
}

export async function PATCH(request, { params }) {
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
    const { id } = await params;
    const orderItemId = Number(id);

    if (
      !Number.isSafeInteger(sellerId) ||
      sellerId <= 0 ||
      !Number.isSafeInteger(orderItemId) ||
      orderItemId <= 0
    ) {
      return NextResponse.json(
        { message: "Data produk pesanan tidak valid." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const statusBaru = body.status;

    const hasil = await prisma.$transaction(async (tx) => {
      // Pastikan produk pesanan benar-benar milik penjual login.
      const item = await tx.orderItem.findFirst({
        where: {
          id: orderItemId,
          product: {
            sellerId,
          },
        },
        select: {
          id: true,
          orderId: true,
          status: true,
          productId: true,
          quantity: true,
        },
      });

      if (!item) {
        return { error: "NOT_FOUND" };
      }

      const statusBerikutnya = TRANSISI_STATUS[item.status] || [];

      if (!statusBerikutnya.includes(statusBaru)) {
        return { error: "INVALID_STATUS" };
      }

      // Kembalikan stok kalau produk pesanan dibatalkan.
      if (statusBaru === "DIBATALKAN" && item.productId) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stok: { increment: item.quantity } },
        });
      }

      // Perbarui status produk pesanan saja.
      const itemDiperbarui = await tx.orderItem.update({
        where: { id: item.id },
        data: { status: statusBaru },
        select: {
          id: true,
          orderId: true,
          status: true,
        },
      });

      // Ambil seluruh status produk dalam pesanan tersebut.
      const semuaItems = await tx.orderItem.findMany({
        where: { orderId: item.orderId },
        select: { status: true },
      });

      // Perbarui status keseluruhan pesanan.
      const statusPesanan = hitungStatusPesanan(
        semuaItems.map((item) => item.status)
      );

      const orderDiperbarui = await tx.order.update({
        where: { id: item.orderId },
        data: { status: statusPesanan },
        select: {
          id: true,
          kode: true,
          status: true,
          updatedAt: true,
        },
      });

      return {
        item: itemDiperbarui,
        order: orderDiperbarui,
      };
    });

    if (hasil.error === "NOT_FOUND") {
      return NextResponse.json(
        { message: "Produk pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (hasil.error === "INVALID_STATUS") {
      return NextResponse.json(
        { message: "Perubahan status tidak diperbolehkan." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Status produk pesanan berhasil diperbarui.",
      item: hasil.item,
      order: hasil.order,
    });
  } catch (error) {
    console.error("Gagal mengubah status produk pesanan:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat mengubah status pesanan." },
      { status: 500 }
    );
  }
}
