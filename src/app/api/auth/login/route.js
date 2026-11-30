import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { buatSession } from "@/lib/session";
import { logger } from "@/lib/logger";

export async function POST(request) {
  try {
    const body = await request.json();

    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });

    const cocok = user
      ? await bcrypt.compare(password, user.password)
      : false;

    if (!cocok) {
      logger.warn("Login gagal", { email });

      return NextResponse.json(
        { message: "Email atau password salah." },
        { status: 401 }
      );
    }

    await buatSession(user);

    logger.info("Login berhasil", { userId: user.id, role: user.role });

    const redirect =
      user.role === "PENJUAL"
        ? "/dashboard/penjual"
        : "/dashboard/pembeli";

    return NextResponse.json({ message: "Berhasil masuk.", redirect });
  } catch (error) {
    logger.error("Gagal login", { error });

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}