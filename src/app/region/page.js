import Image from "next/image";
import Link from "next/link";
import BackLink from "@/components/BackLink";
import { prisma } from "@/lib/prisma";
import { tentukanRegion } from "@/lib/region";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Region | Jruek",
  description: "Temukan makanan fermentasi khas berdasarkan daerah asalnya.",
};

const REGION = [
  {
    id: "aceh",
    nama: "Aceh",
    deskripsi: "Rasa khas ujung barat Nusantara.",
  },
  {
    id: "sumatra",
    nama: "Sumatra",
    deskripsi: "Tradisi fermentasi dari pulau Sumatra.",
  },
  {
    id: "jawa",
    nama: "Jawa",
    deskripsi: "Warisan rasa dari tanah Jawa.",
  },
  {
    id: "lainnya",
    nama: "Daerah Lainnya",
    deskripsi: "Dari berbagai penjuru Nusantara.",
  },
];


function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function RegionPage() {
  let products = [];
  let error = "";

  try {
    products = await prisma.product.findMany({
      orderBy: { id: "asc" },
    });
  } catch (err) {
    console.error("Gagal mengambil produk untuk halaman region:", err);
    error = "Produk gagal dimuat. Silakan coba lagi nanti.";
  }

  // Kelompokkan produk per wilayah.
  const kelompok = Object.fromEntries(REGION.map((r) => [r.id, []]));

  for (const product of products) {
    kelompok[tentukanRegion(product.daerah)].push(product);
  }

  // "Daerah Lainnya" hanya ditampilkan kalau memang ada produknya.
  const regionTampil = REGION.filter(
    (r) => r.id !== "lainnya" || kelompok.lainnya.length > 0
  );

  return (
    <main className="min-h-screen bg-[#F7F4F0] px-5 py-12 text-[#632713]">
      <div className="pembatas-anyaman -mx-5 -mt-12 mb-10" aria-hidden="true" />

      <div className="mx-auto max-w-6xl">
        <BackLink fallback="/" className="text-sm font-semibold text-[#EC6426] hover:underline">
          ← Kembali
        </BackLink>

        <section className="mt-8 max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#EC6426]">
            Jelajah Daerah
          </p>

          <h1 className="font-heading mt-3 text-4xl font-extrabold sm:text-5xl">
            Temukan rasa dari daerahnya
          </h1>

          <p className="mt-5 leading-7 text-[#8A6859]">
            Setiap daerah punya cara fermentasi dan cita rasa sendiri. Pilih
            daerah dan kenali makanan khasnya.
          </p>
        </section>

        {error && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Navigasi cepat antar daerah */}
        <nav className="mt-8 flex flex-wrap gap-2">
          {regionTampil.map((region) => (
            <a
              key={region.id}
              href={`#${region.id}`}
              className="rounded-full border border-[#E8D7CC] bg-white px-4 py-2 text-sm font-semibold transition hover:border-[#EC6426] hover:text-[#EC6426]"
            >
              {region.nama}
              <span className="ml-2 text-xs text-[#8A6859]">
                {kelompok[region.id].length}
              </span>
            </a>
          ))}
        </nav>

        {/* Daftar produk per daerah */}
        {regionTampil.map((region) => {
          const items = kelompok[region.id];

          return (
            <section
              key={region.id}
              id={region.id}
              className="mt-14 scroll-mt-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-heading text-2xl font-bold">{region.nama}</h2>
                  <p className="mt-1 text-sm text-[#8A6859]">
                    {region.deskripsi}
                  </p>
                </div>

                <p className="text-sm font-semibold text-[#EC6426]">
                  {items.length} produk
                </p>
              </div>

              {items.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-[#E8D7CC] bg-white p-8 text-center text-sm text-[#8A6859]">
                  Belum ada produk dari daerah ini.
                </div>
              ) : (
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((product) => (
                    <Link
                      key={product.id}
                      href={`/explore/${product.id}`}
                      className="group overflow-hidden rounded-2xl border border-[#F1D8C8] bg-white shadow-sm transition hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#FDE3CF]">
                        {product.gambar ? (
                          <Image
                            src={product.gambar}
                            alt={product.nama}
                            fill
                            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-4xl font-bold text-[#EC6426]/60">
                            {product.nama.charAt(0)}
                          </div>
                        )}

                        {product.stok <= 0 && (
                          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                            Stok habis
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        <p className="text-xs text-[#8A6859]">
                          {product.kategori} · {product.daerah}
                        </p>

                        <h3 className="font-heading mt-1 font-bold transition group-hover:text-[#EC6426]">
                          {product.nama}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#8A6859]">
                          {product.deskripsiSingkat}
                        </p>

                        <p className="mt-3 font-extrabold text-[#EC6426]">
                          {formatRupiah(product.harga)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        <section className="mt-16 text-center">
          <Link
            href="/explore"
            className="inline-block rounded-xl bg-[#EC6426] px-6 py-3 font-semibold text-white transition hover:bg-[#D9531B]"
          >
            Lihat Semua Produk
          </Link>
        </section>
      </div>
    </main>
  );
}