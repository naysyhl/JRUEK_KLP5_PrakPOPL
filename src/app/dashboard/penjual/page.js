import Link from "next/link";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import LogoutButton from "@/components/auth/LogoutButton";
import DeleteProductButton from "@/components/seller/DeleteProductButton";

export const dynamic = "force-dynamic";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
});

const H = "font-[family-name:var(--font-display)]";

const rupiah = (value) =>
  "Rp" + new Intl.NumberFormat("id-ID").format(value);

function statusStok(stok) {
  if (stok === 0) {
    return { label: "Habis", style: "bg-[#FFE4E1] text-[#B3261E]" };
  }

  if (stok <= 10) {
    return { label: "Menipis", style: "bg-[#FFF0CF] text-[#9A6200]" };
  }

  return { label: "Tersedia", style: "bg-[#E3F4E6] text-[#2E7D32]" };
}

export default async function DashboardPenjual() {
  const session = await ambilSession();

  const products = await prisma.product.findMany({
    where: { sellerId: session.id },
    orderBy: { id: "asc" },
  });

  const totalStok = products.reduce((sum, p) => sum + p.stok, 0);
  const stokMenipis = products.filter((p) => p.stok <= 10).length;
  const nilaiStok = products.reduce((sum, p) => sum + p.harga * p.stok, 0);

  const stats = [
    { label: "Total produk", value: products.length, glyph: "▦" },
    { label: "Total stok", value: totalStok, glyph: "◈" },
    { label: "Stok menipis", value: stokMenipis, glyph: "!" },
    { label: "Nilai stok", value: rupiah(nilaiStok), glyph: "Rp" },
  ];

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen overflow-x-hidden bg-[#F7F4F0] font-[family-name:var(--font-body)] text-[#632713]`}
    >
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#632713]/8 bg-[#FFF8F2]/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          <Link href="/" className="flex shrink-0 items-center">
            <img
              src="/logo.png"
              alt="JRUEK"
              className="h-10 w-10 object-contain sm:h-11 sm:w-11"
            />

            <div className="ml-2 leading-none">
              <p className={`${H} text-xl font-extrabold tracking-tight`}>
                JRUEK
              </p>

              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#EC6426]">
                Seller Center
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <span className="rounded-full bg-[#632713] px-5 py-2 text-sm font-bold text-[#FDE3CF]">
              Produk
            </span>

            <span className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-[#632713]/40">
              Pesanan
              <span className="rounded-full bg-[#FDE3CF] px-2 py-0.5 text-[9px] font-bold text-[#EC6426]">
                Segera
              </span>
            </span>

            <span className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-[#632713]/40">
              Profil
              <span className="rounded-full bg-[#FDE3CF] px-2 py-0.5 text-[9px] font-bold text-[#EC6426]">
                Segera
              </span>
            </span>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-white py-1 pl-1 pr-4 ring-1 ring-[#632713]/10 sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8A91F] text-sm font-extrabold text-[#632713]">
                {session.nama?.[0]?.toUpperCase() ?? "P"}
              </span>

              <span className="max-w-[120px] truncate text-sm font-bold">
                {session.nama}
              </span>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-8 lg:px-10">
        {/* BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-[#632713]">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#EC6426]/30 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-[#F8A91F]/20 blur-3xl" />

          <div className="relative grid gap-6 p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <span className="inline-block rounded-full bg-[#F8A91F] px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#632713]">
                Dashboard penjual
              </span>

              <h1
                className={`${H} mt-4 max-w-2xl text-3xl font-extrabold leading-tight text-[#FDE3CF] sm:text-5xl`}
              >
                Halo, {session.nama}. Ayo kenalkan rasa Nusantara.
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#FDE3CF]/75 sm:text-base">
                Kelola produk fermentasimu, atur stok, dan siapkan etalase
                terbaik untuk para pembeli.
              </p>
            </div>

            <Link
              href="/dashboard/penjual/produk/baru"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#EC6426] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#F8A91F] hover:text-[#632713] sm:w-fit"
            >
              <span className="text-lg leading-none">+</span>
              Tambah produk
            </Link>
          </div>
        </section>

        {/* STATISTIK */}
        <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(99,39,19,0.04)] sm:p-5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FDE3CF] text-sm font-black text-[#EC6426]">
                {s.glyph}
              </span>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#632713]/45">
                  {s.label}
                </p>

                <p className={`${H} truncate text-xl font-extrabold sm:text-2xl`}>
                  {s.value}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* DAFTAR PRODUK */}
        <section className="mt-12">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC6426]">
            ETALASE
          </p>

          <h2
            className={`${H} mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl`}
          >
            Produk saya
          </h2>

          {products.length === 0 ? (
            <div className="mt-5 rounded-3xl bg-white p-10 text-center shadow-[0_2px_12px_rgba(99,39,19,0.04)] sm:p-14">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FDE3CF] text-2xl text-[#EC6426]">
                +
              </div>

              <h3 className={`${H} mt-4 text-xl font-bold`}>
                Etalasemu masih kosong
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-[#632713]/60">
                Tambahkan produk fermentasi pertamamu dan mulai kenalkan
                ceritanya ke pembeli.
              </p>

              <Link
                href="/dashboard/penjual/produk/baru"
                className="mt-6 inline-flex rounded-full bg-[#EC6426] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#632713]"
              >
                Tambah produk pertama
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => {
                const status = statusStok(p.stok);

                return (
                  <article
                    key={p.id}
                    className="group min-w-0 overflow-hidden rounded-2xl bg-white shadow-[0_2px_10px_rgba(99,39,19,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(99,39,19,0.12)]"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#FDE3CF]">
                      <img
                        src={p.gambar}
                        alt={p.nama}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <span
                        className={`absolute left-2 top-2 rounded-md px-2.5 py-1 text-[10px] font-bold shadow-sm sm:left-3 sm:top-3 ${status.style}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="p-3 sm:p-4">
                      <p className="truncate text-[10px] text-[#632713]/50 sm:text-[11px]">
                        {p.daerah} · {p.kategori}
                      </p>

                      <h3
                        className={`${H} mt-1 truncate text-sm font-bold sm:text-base`}
                      >
                        {p.nama}
                      </h3>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-extrabold sm:text-lg">
                          {rupiah(p.harga)}
                        </p>

                        <p className="shrink-0 text-[11px] font-semibold text-[#632713]/55">
                          Stok {p.stok}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Link
                          href={`/dashboard/penjual/produk/${p.id}/edit`}
                          className="flex-1 rounded-full bg-[#FDE3CF] px-4 py-2 text-center text-xs font-bold text-[#632713] transition hover:bg-[#F8A91F]"
                        >
                          Edit
                        </Link>

                        <DeleteProductButton id={p.id} nama={p.nama} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}