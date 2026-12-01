import Link from "next/link";
import BackLink from "@/components/BackLink";

export const metadata = {
  title: "Bantuan | Jruek",
  description: "Panduan berbelanja dan pertanyaan umum seputar Jruek.",
};

const LANGKAH = [
  {
    judul: "Daftar atau masuk",
    isi: "Buat akun sebagai pembeli, lalu masuk untuk mulai berbelanja.",
  },
  {
    judul: "Pilih produk",
    isi: "Jelajahi produk di halaman Explore, lalu buka detailnya.",
  },
  {
    judul: "Masukkan ke keranjang",
    isi: "Atur jumlah sesuai stok yang tersedia, lalu tambahkan ke keranjang.",
  },
  {
    judul: "Checkout",
    isi: "Isi nama penerima, nomor HP, dan alamat lengkap, lalu buat pesanan.",
  },
  {
    judul: "Pantau pesanan",
    isi: "Lihat status pesananmu kapan saja di halaman Pesanan Saya.",
  },
];

const FAQ = [
  {
    tanya: "Apakah saya harus punya akun untuk berbelanja?",
    jawab:
      "Kamu bisa menjelajahi produk tanpa akun. Namun untuk memakai keranjang, checkout, dan melihat pesanan, kamu perlu masuk sebagai pembeli.",
  },
  {
    tanya: "Kenapa saya tidak bisa menambah jumlah produk di keranjang?",
    jawab:
      "Jumlah di keranjang tidak bisa melebihi stok yang tersedia. Jika tombol tambah tidak bisa ditekan, berarti jumlahmu sudah mencapai batas stok.",
  },
  {
    tanya: "Kenapa produk tertentu tidak bisa dimasukkan ke keranjang?",
    jawab:
      "Produk dengan stok habis ditandai \"Stok habis\" dan tidak dapat dipesan sampai penjual menambah stoknya.",
  },
  {
    tanya: "Apa arti status pesanan?",
    jawab:
      "Menunggu berarti pesanan menunggu konfirmasi penjual. Diproses berarti penjual sedang menyiapkan pesananmu. Dikirim berarti pesanan dalam perjalanan. Selesai berarti pesanan sudah diterima. Dibatalkan berarti pesanan tidak dilanjutkan.",
  },
  {
    tanya: "Di mana saya bisa melihat riwayat pesanan?",
    jawab:
      "Buka halaman Pesanan Saya. Di sana tersedia semua pesananmu beserta status dan rincian produknya.",
  },
  {
    tanya: "Satu pesanan berisi produk dari beberapa penjual, bagaimana statusnya?",
    jawab:
      "Setiap produk diproses oleh penjualnya masing-masing, sehingga status tiap produk bisa berbeda. Status keseluruhan pesanan menyesuaikan perkembangan produk di dalamnya.",
  },
  {
    tanya: "Bagaimana cara menjual produk di Jruek?",
    jawab:
      "Saat mendaftar, pilih \"Daftar sebagai penjual\". Setelah masuk, kamu bisa menambah produk, mengatur stok, dan mengelola pesanan masuk dari dashboard penjual.",
  },
];

export default function BantuanPage() {
  return (
    <main className="min-h-screen bg-[#F7F4F0] px-5 py-12 text-[#632713]">
      <div className="pembatas-anyaman -mx-5 -mt-12 mb-10" aria-hidden="true" />

      <div className="mx-auto max-w-3xl">
        <BackLink fallback="/" className="text-sm font-semibold text-[#EC6426] hover:underline">
          ← Kembali
        </BackLink>

        <section className="mt-8">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#EC6426]">
            Pusat Bantuan
          </p>

          <h1 className="font-heading mt-3 text-4xl font-extrabold">Ada yang bisa kami bantu?</h1>

          <p className="mt-4 leading-7 text-[#8A6859]">
            Panduan singkat berbelanja di Jruek dan jawaban atas pertanyaan yang
            sering diajukan.
          </p>
        </section>

        {/* Langkah belanja */}
        <section className="mt-12">
          <h2 className="font-heading text-2xl font-bold">Cara berbelanja</h2>

          <ol className="mt-6 space-y-4">
            {LANGKAH.map((langkah, index) => (
              <li
                key={langkah.judul}
                className="flex gap-4 rounded-2xl border border-[#F1D8C8] bg-white p-5 shadow-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EC6426] text-sm font-bold text-white">
                  {index + 1}
                </span>

                <div>
                  <h3 className="font-heading font-bold">{langkah.judul}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#8A6859]">
                    {langkah.isi}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold">Pertanyaan umum</h2>

          <div className="mt-6 space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.tanya}
                className="group rounded-2xl border border-[#F1D8C8] bg-white p-5 shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {item.tanya}
                  <span className="shrink-0 text-xl text-[#EC6426] transition group-open:rotate-45">
                    +
                  </span>
                </summary>

                <p className="mt-3 text-sm leading-6 text-[#8A6859]">
                  {item.jawab}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Aksi cepat */}
        <section className="mt-14 grid gap-3 sm:grid-cols-2">
          <Link
            href="/pesanan"
            className="rounded-xl bg-[#EC6426] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#D9531B]"
          >
            Lihat Pesanan Saya
          </Link>

          <Link
            href="/explore"
            className="rounded-xl border border-[#E8D7CC] bg-white px-5 py-3 text-center font-semibold transition hover:bg-[#F7F4F0]"
          >
            Jelajahi Produk
          </Link>
        </section>
      </div>
    </main>
  );
}