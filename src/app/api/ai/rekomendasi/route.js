import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const MAKS_PESAN = 10;
const MAKS_PANJANG = 500;

function bersihkanRiwayat(messages) {
  if (!Array.isArray(messages)) return [];

  const riwayat = messages
    .filter(
      (m) =>
        m &&
        typeof m.text === "string" &&
        m.text.trim() &&
        (m.role === "user" || m.role === "model")
    )
    .slice(-MAKS_PESAN)
    .map((m) => ({
      role: m.role,
      parts: [{ text: m.text.slice(0, MAKS_PANJANG) }],
    }));

  // Gemini mewajibkan percakapan diawali pesan dari user
  while (riwayat.length && riwayat[0].role !== "user") riwayat.shift();

  return riwayat;
}

function buatPrompt(produk) {
  const daftar = produk
    .map(
      (p) =>
        `- id ${p.id}: ${p.nama} | ${p.kategori} | ${p.daerah} | Rp${p.harga} | ${p.deskripsiSingkat}`
    )
    .join("\n");

  return `Kamu adalah "Jruek AI", asisten ramah di JRUEK, marketplace makanan fermentasi tradisional Nusantara.
Tugasmu: merekomendasikan produk dari daftar di bawah sesuai selera pembeli (misalnya manis, asam, gurih, pedas, atau asal daerah).

Aturan:
- Jawab dalam bahasa Indonesia yang santai, sopan, dan singkat (maksimal 4 kalimat).
- Hanya rekomendasikan produk yang ada di daftar. Jangan mengarang produk, harga, atau rasa di luar daftar.
- Kalau tidak ada yang cocok, katakan jujur dan tawarkan produk terdekat.
- Kalau pertanyaan tidak berhubungan dengan makanan fermentasi atau JRUEK, arahkan kembali dengan sopan.
- Rekomendasikan 1 sampai 3 produk.

Balas HANYA dengan JSON: {"jawaban": "teks jawabanmu", "produkIds": [angka id produk yang kamu rekomendasikan]}

Daftar produk yang tersedia:
${daftar}`;
}

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "Jruek AI belum dikonfigurasi" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const contents = bersihkanRiwayat(body?.messages);

    if (contents.length === 0) {
      return NextResponse.json(
        { message: "Pesan tidak boleh kosong" },
        { status: 400 }
      );
    }

    const produk = await prisma.product.findMany({
      where: { stok: { gt: 0 } },
      select: {
        id: true,
        nama: true,
        harga: true,
        daerah: true,
        kategori: true,
        deskripsiSingkat: true,
        gambar: true,
      },
      orderBy: { id: "asc" },
    });

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buatPrompt(produk) }] },
          contents,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
      }
    );

    if (!res.ok) {
      const detail = await res.text();
      console.error("Gemini error:", res.status, detail);

      if (res.status === 429) {
        return NextResponse.json(
          { message: "Jruek AI sedang sibuk, coba lagi sebentar ya" },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { message: "Jruek AI sedang bermasalah" },
        { status: 502 }
      );
    }

    const data = await res.json();
    const teks = (data?.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.text || "")
      .join("");

    let jawaban = "Maaf, aku belum bisa menjawab itu. Coba tanya lagi ya.";
    let ids = [];

    try {
      const hasil = JSON.parse(teks);
      if (typeof hasil.jawaban === "string") jawaban = hasil.jawaban;
      if (Array.isArray(hasil.produkIds)) ids = hasil.produkIds;
    } catch {
      if (teks.trim()) jawaban = teks.trim();
    }

    // Hanya kirim produk yang benar-benar ada di database
    const rekomendasi = produk
      .filter((p) => ids.includes(p.id))
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        nama: p.nama,
        harga: p.harga,
        daerah: p.daerah,
        gambar: p.gambar,
      }));

    return NextResponse.json({ jawaban, produk: rekomendasi });
  } catch (error) {
    console.error("Gagal memproses Jruek AI:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada Jruek AI" },
      { status: 500 }
    );
  }
}
