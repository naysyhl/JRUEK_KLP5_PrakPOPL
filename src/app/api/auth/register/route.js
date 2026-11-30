import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function POST(request) {
  try {
    const body = await request.json();

    const nama = String(body.nama ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const peran = String(body.peran ?? "pembeli").toUpperCase();

    if (!nama || !email || !password) {
      return NextResponse.json(
        { message: "Nama, email, dan password wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: "Password minimal 8 karakter." },
        { status: 400 }
      );
    }

    if (!["PEMBELI", "PENJUAL"].includes(peran)) {
      return NextResponse.json(
        { message: "Peran tidak valid." },
        { status: 400 }
      );
    }

    const sudahAda = await prisma.user.findUnique({ where: { email } });

    if (sudahAda) {
      logger.warn("Daftar ditolak, email sudah terdaftar", { email });

      return NextResponse.json(
        { message: "Email sudah terdaftar." },
        { status: 409 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { nama, email, password: hashed, role: peran },
      select: { id: true, nama: true, email: true, role: true },
    });

    logger.info("Akun baru dibuat", { userId: user.id, role: user.role });

    return NextResponse.json(
      { message: "Akun berhasil dibuat.", user },
      { status: 201 }
    );
  } catch (error) {
    logger.error("Gagal daftar", { error });

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}