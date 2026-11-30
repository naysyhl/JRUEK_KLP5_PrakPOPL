import { NextResponse } from "next/server";
import { ambilSession } from "@/lib/session";

export const dynamic = "force-dynamic";

// Mengembalikan identitas singkat pengguna yang sedang login.
export async function GET() {
  const session = await ambilSession();

  if (!session) {
    return NextResponse.json(
      { message: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    nama: session.nama,
    role: session.role,
  });
}