import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { buatSession } from "@/lib/session";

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
      return NextResponse.json(
        { message: "Email atau password salah." },
        { status: 401 }
      );
    }

    await buatSession(user);

    const redirect =
      user.role === "PENJUAL"
        ? "/dashboard/penjual"
        : "/dashboard/pembeli";

    return NextResponse.json({ message: "Berhasil masuk.", redirect });
  } catch (error) {
    console.error("Gagal login:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}