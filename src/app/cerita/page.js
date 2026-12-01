import Image from "next/image";
import Link from "next/link";import BackLink from "@/components/BackLink";

export const metadata = {
  title: "Cerita | Jruek",
  description:
    "Kisah di balik makanan fermentasi tradisional dari berbagai daerah Nusantara.",
};

const CERITA = [
  {
    nama: "Jruek Drien",
    daerah: "Aceh",
    gambar: "/foods/jruek-drien.jpg",
    isi: "Durian yang diasamkan hingga punya rasa asam dan aroma yang khas. Di Aceh, kata jruek dikenal untuk makanan yang diawetkan, sehingga hasil panen yang melimpah bisa dinikmati lebih lama.",
  },
  {
    nama: "Tempoyak",
    daerah: "Sumatra",
    gambar: "/foods/tempoyak.jpg",
    isi: "Daging durian yang difermentasi dan biasa dimasak menjadi sambal atau campuran lauk. Rasa asam gurihnya menjadi ciri masakan di sejumlah daerah di Sumatra.",
  },
  {
    nama: "Tempe",
    daerah: "Jawa",
    gambar: "/foods/tempe.jpg",
    isi: "Kedelai yang diragikan dengan kapang hingga menyatu menjadi satu kesatuan padat. Tempe sudah lama menjadi lauk sehari-hari dan dikenal luas di seluruh Indonesia.",
  },
  {
    nama: "Peuyeum",
    daerah: "Jawa Barat",
    gambar: "/foods/peuyeum.jpg",
    isi: "Singkong yang difermentasi dengan ragi sehingga terasa manis, lembut, dan sedikit asam. Peuyeum kerap dijadikan camilan dan oleh-oleh khas dari tanah Sunda.",
  },
];

export default function CeritaPage() {
  return (
    <main className="min-h-screen bg-[#F7F4F0] px-5 py-12 text-[#632713]">
      <div className="pembatas-anyaman -mx-5 -mt-12 mb-10" aria-hidden="true" />

      <div className="mx-auto max-w-5xl">
        <BackLink fallback="/" className="text-sm font-semibold text-[#EC6426] hover:underline">
          ← Kembali
        </BackLink>

        {/* Pembuka */}
        <section className="mt-8 max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#EC6426]">
            Cerita Jruek
          </p>

          <h1 className="font-heading mt-3 text-4xl font-extrabold sm:text-5xl">
            Rasa yang tumbuh bersama waktu
          </h1>

          <p className="mt-5 leading-7 text-[#8A6859]">
            Sebelum ada lemari es, orang Nusantara sudah pandai menjaga
            makanan. Salah satu caranya adalah fermentasi, yaitu membiarkan
            mikroba seperti ragi, bakteri, dan kapang mengubah bahan pangan
            menjadi sesuatu yang lebih awet dan lebih kaya rasa.
          </p>
        </section>

        {/* Apa itu fermentasi */}
        <section className="mt-12 rounded-3xl border border-[#F1D8C8] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-heading text-2xl font-bold">Apa itu fermentasi?</h2>

          <p className="mt-3 leading-7 text-[#8A6859]">
            Fermentasi adalah proses alami ketika mikroorganisme mengurai
            bahan makanan. Hasilnya bisa berupa rasa asam, aroma yang kuat,
            atau tekstur baru. Setiap daerah punya bahan, cara, dan kebiasaan
            sendiri, sehingga satu teknik yang sama bisa melahirkan makanan
            yang sangat berbeda.
          </p>
        </section>

        {/* Kisah per produk */}
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold">Kisah dari berbagai daerah</h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {CERITA.map((item) => (
              <article
                key={item.nama}
                className="overflow-hidden rounded-2xl border border-[#F1D8C8] bg-white shadow-sm"
              >
                <div className="relative aspect-[16/10] w-full bg-[#FDE3CF]">
                  <Image
                    src={item.gambar}
                    alt={item.nama}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>

                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#EC6426]">
                    {item.daerah}
                  </p>

                  <h3 className="font-heading mt-2 text-xl font-bold">{item.nama}</h3>

                  <p className="mt-3 text-sm leading-6 text-[#8A6859]">
                    {item.isi}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Mengapa dilestarikan */}
        <section className="mt-14 max-w-3xl">
          <h2 className="font-heading text-2xl font-bold">Mengapa perlu dilestarikan?</h2>

          <p className="mt-3 leading-7 text-[#8A6859]">
            Banyak makanan fermentasi dibuat secara turun-temurun oleh
            pengrajin kecil. Dengan membeli langsung dari mereka, kita ikut
            menjaga pengetahuan tradisional itu tetap hidup, sekaligus
            mendukung usaha lokal di daerah asalnya.
          </p>
        </section>

        {/* Ajakan */}
        <section className="motif-anyaman-terang mt-14 rounded-3xl bg-[#EC6426] px-6 py-10 text-center text-white">
          <h2 className="font-heading text-2xl font-bold">Kenali lebih banyak daerah</h2>
          <p className="mt-2 text-sm text-white/90">
            Temukan produk fermentasi sesuai daerah asalnya.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/region"
              className="rounded-xl bg-white px-6 py-3 font-semibold text-[#EC6426] transition hover:bg-[#F7F4F0]"
            >
              Lihat Region
            </Link>

            <Link
              href="/explore"
              className="rounded-xl border border-white/70 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Jelajahi Produk
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}