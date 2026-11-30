import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import { logger } from "@/lib/logger";
import { boleh, hitungStatusPesanan } from "@/lib/statusPesanan";

export async function PATCH(request, { params }) {
  try {
    const session = await ambilSession();

    if (!session || session.role !== "PENJUAL") {
      return NextResponse.json(
        { message: "Hanya penjual yang boleh mengubah status pesanan." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const itemId = Number(id);

    if (!Number.isInteger(itemId)) {
      return NextResponse.json(
        { message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const statusBaru = String(body.status ?? "");

    const item = await prisma.orderItem.findFirst({
      where: { id: itemId, product: { sellerId: session.id } },
    });

    if (!item) {
      return NextResponse.json(
        { message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!boleh(item.status, statusBaru)) {
      return NextResponse.json(
        { message: `Status tidak bisa diubah dari ${item.status} ke ${statusBaru}.` },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.orderItem.update({
        where: { id: item.id },
        data: { status: statusBaru },
      });

      const semua = await tx.orderItem.findMany({
        where: { orderId: item.orderId },
        select: { status: true },
      });

      await tx.order.update({
        where: { id: item.orderId },
        data: { status: hitungStatusPesanan(semua.map((i) => i.status)) },
      });
    });

    logger.info("Status pesanan diubah", {
      userId: session.id,
      orderItemId: item.id,
      dari: item.status,
      ke: statusBaru,
    });

    return NextResponse.json({ message: "Status pesanan diperbarui." });
  } catch (error) {
    logger.error("Gagal mengubah status pesanan", { error });

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}