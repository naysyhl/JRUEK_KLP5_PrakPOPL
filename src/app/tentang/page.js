import Link from "next/link";
import BackLink from "@/components/BackLink";

export const metadata = {
  title: "Tentang | Jruek",
  description:
    "Mengenal Jruek, marketplace produk fermentasi tradisional Nusantara.",
};



const NILAI = [
  {
    judul: "Melestarikan tradisi",
    isi: "Fermentasi adalah warisan leluhur. Jruek membantu pembuat lokal menjaga dan memperkenalkan cara-cara tradisional itu.",
  },
  {
    judul: "Langsung dari daerahnya",
    isi: "Setiap produk berasal dari daerah asalnya, dari Aceh sampai Jawa, dengan cita rasa khas masing-masing.",
  },
  {
    judul: "Mendukung penjual lokal",
    isi: "Penjual dapat mengelola produk dan pesanan sendiri, sehingga usaha kecil punya tempat untuk tumbuh.",
  },
];

export default function TentangPage() {
  return (
    <main className="min-h-screen bg-[#F7F4F0] px-5 py-12 text-[#632713]">
      <div className="pembatas-anyaman -mx-5 -mt-12 mb-10" aria-hidden="true" />

      <div className="mx-auto max-w-4xl">
        <BackLink fallback="/" className="text-sm font-semibold text-[#EC6426] hover:underline">
          ← Kembali
        </BackLink>

        {/* Pembuka */}
        <section className="mt-8">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#EC6426]">
            Tentang Jruek
          </p>

          <h1 className="font-heading mt-3 text-4xl font-extrabold sm:text-5xl">
            Cita rasa fermentasi Nusantara, dalam satu tempat
          </h1>

          <p className="mt-5 max-w-2xl leading-7 text-[#8A6859]">
            Jruek adalah marketplace produk fermentasi tradisional Indonesia.
            Dari jruek drien khas Aceh, tempoyak Sumatra, sampai tempe dan oncom
            dari Jawa, kami mempertemukan pembeli dengan makanan fermentasi
            yang kaya rasa dan sarat cerita.
          </p>
        </section>

        {/* Nilai */}
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold">Yang kami percaya</h2>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {NILAI.map((item) => (
              <div
                key={item.judul}
                className="rounded-2xl border border-[#F1D8C8] bg-white p-6 shadow-sm"
              >
                <h3 className="font-heading font-bold">{item.judul}</h3>
                <p className="mt-3 text-sm leading-6 text-[#8A6859]">
                  {item.isi}
                </p>
              </div>
            ))}
          </div>
        </section>

        
        {/* Ajakan */}
        <section className="motif-anyaman-terang mt-14 rounded-3xl bg-[#EC6426] px-6 py-10 text-center text-white">
          <h2 className="font-heading text-2xl font-bold">Siap mencicipi?</h2>
          <p className="mt-2 text-sm text-white/90">
            Jelajahi produk fermentasi dari berbagai daerah.
          </p>

          <Link
            href="/explore"
            className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-[#EC6426] transition hover:bg-[#F7F4F0]"
          >
            Jelajahi Produk
          </Link>
        </section>
      </div>
    </main>
  );
}