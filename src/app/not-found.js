import Link from "next/link";

export const metadata = {
  title: "Halaman tidak ditemukan | Jruek",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F4F0] px-6 text-center text-[#632713]">
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#EC6426]">
        Error 404
      </p>

      <h1 className="font-heading mt-4 text-4xl font-extrabold sm:text-5xl">
        Halaman tidak ditemukan
      </h1>

      <p className="mt-4 max-w-md text-sm leading-6 text-[#8A6859]">
        Sepertinya halaman yang kamu cari sudah berpindah atau memang tidak
        pernah ada. Yuk, kembali menjelajahi produk fermentasi Nusantara.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[#EC6426] px-6 py-3 font-semibold text-white transition hover:bg-[#D9531B]"
        >
          Kembali ke Beranda
        </Link>

        <Link
          href="/explore"
          className="rounded-xl border border-[#E8D7CC] px-6 py-3 font-semibold transition hover:bg-white"
        >
          Jelajahi Produk
        </Link>
      </div>
    </main>
  );
}