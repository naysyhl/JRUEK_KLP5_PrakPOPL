import { NextResponse } from "next/server";
import { hapusSession } from "@/lib/session";

export async function POST() {
  await hapusSession();

  return NextResponse.json({ message: "Berhasil keluar." });
}