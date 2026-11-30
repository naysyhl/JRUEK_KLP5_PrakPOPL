import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSession, buatSession } from "@/lib/session";
import { logger } from "@/lib/logger";

export async function PATCH(request) {
  try {
    const session = await ambilSession();

    if (!session || session.role !== "PENJUAL") {
      return NextResponse.json(
        { message: "Hanya penjual yang boleh mengubah profil." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const nama = String(body.nama ?? "").trim();
    const namaToko = String(body.namaToko ?? "").trim();
    const noHp = String(body.noHp ?? "").trim();
    const alamat = String(body.alamat ?? "").trim();

    if (!nama) {
      return NextResponse.json(
        { message: "Nama wajib diisi." },
        { status: 400 }
      );
    }

    if (nama.length > 80 || namaToko.length > 80) {
      return NextResponse.json(
        { message: "Nama dan nama toko maksimal 80 karakter." },
        { status: 400 }
      );
    }

    if (noHp && !/^[0-9+\s-]{8,20}$/.test(noHp)) {
      return NextResponse.json(
        { message: "Nomor HP tidak valid." },
        { status: 400 }
      );
    }

    if (alamat.length > 300) {
      return NextResponse.json(
        { message: "Alamat maksimal 300 karakter." },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: session.id },
      data: {
        nama,
        namaToko: namaToko || null,
        noHp: noHp || null,
        alamat: alamat || null,
      },
      select: { id: true, nama: true, namaToko: true, noHp: true, alamat: true },
    });

    // Nama ikut disimpan di cookie login, jadi cookie diperbarui
    await buatSession({ id: user.id, role: session.role, nama: user.nama });

    logger.info("Profil penjual diperbarui", { userId: user.id });

    return NextResponse.json({ message: "Profil berhasil disimpan.", user });
  } catch (error) {
    logger.error("Gagal menyimpan profil", { error });

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}