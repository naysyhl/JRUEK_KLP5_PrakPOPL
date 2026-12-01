import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

export const dynamic = "force-dynamic";

async function ambilPembeli() {
  const session = await ambilSession();
  if (!session || session.role !== "PEMBELI") return null;
  return Number(session.id);
}

async function ambilProductId(request) {
  try {
    const body = await request.json();
    const productId = Number(body.productId);
    if (!Number.isSafeInteger(productId) || productId <= 0) return null;
    return productId;
  } catch {
    return null;
  }
}

const belumLogin = () =>
  NextResponse.json({ message: "Silakan login sebagai pembeli." }, { status: 401 });

const idTidakValid = () =>
  NextResponse.json({ message: "ID produk tidak valid." }, { status: 400 });

const errorServer = () =>
  NextResponse.json({ message: "Terjadi kesalahan pada server." }, { status: 500 });

// Ambil daftar ID produk favorit
export async function GET() {
  try {
    const userId = await ambilPembeli();
    if (!userId) return belumLogin();

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      select: { productId: true },
    });

    return NextResponse.json({ productIds: favorites.map((f) => f.productId) });
  } catch (error) {
    console.error("Gagal mengambil favorit:", error);
    return errorServer();
  }
}

// Tambah ke favorit
// Tambah ke favorit
export async function POST(request) {
  try {
    const userId = await ambilPembeli();
    if (!userId) return belumLogin();

    const productId = await ambilProductId(request);
    if (!productId) return idTidakValid();

    await prisma.favorite.upsert({
      where: { userId_productId: { userId, productId } },
      update: {},
      create: { userId, productId },
    });

    return NextResponse.json({ productId }, { status: 201 });
  } catch (error) {
    console.error("Gagal menambah favorit:", error);
    return errorServer();
  }
}

// Hapus dari favorit
export async function DELETE(request) {
  try {
    const userId = await ambilPembeli();
    if (!userId) return belumLogin();

    const productId = await ambilProductId(request);
    if (!productId) return idTidakValid();

    await prisma.favorite.deleteMany({ where: { userId, productId } });

    return NextResponse.json({ productId });
  } catch (error) {
    console.error("Gagal menghapus favorit:", error);
    return errorServer();
  }
}