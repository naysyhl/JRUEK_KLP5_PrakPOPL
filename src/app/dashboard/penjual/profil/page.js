import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import SellerHeader from "@/components/seller/SellerHeader";
import LogoutButton from "@/components/auth/LogoutButton";
import { display, body } from "@/lib/fonts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil Penjual | JRUEK" };

const H = "font-[family-name:var(--font-display)]";

const tanggal = (d) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(d);

export default async function ProfilPenjual() {
  const session = await ambilSession();

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { nama: true, email: true, createdAt: true },
  });

  if (!user) redirect("/login");

  const jumlahProduk = await prisma.product.count({
    where: { sellerId: session.id },
  });

  const pesananBaru = await prisma.orderItem.count({
    where: { status: "MENUNGGU", product: { sellerId: session.id } },
  });

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen bg-[#F7F4F0] font-[family-name:var(--font-body)] text-[#632713]`}
    >
      <SellerHeader
        nama={user.nama}
        active="profil"
        pesananBaru={pesananBaru}
      />

      <div className="mx-auto max-w-[900px] px-4 pb-16 pt-8 sm:px-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC6426]">
          PROFIL
        </p>

        <h1
          className={`${H} mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl`}
        >
          Profil penjual
        </h1>

        <section className="relative mt-6 flex flex-col items-center gap-5 overflow-hidden rounded-3xl bg-[#632713] p-8 text-center sm:flex-row sm:text-left">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#EC6426]/30 blur-3xl" />

          <span
            className={`${H} relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#F8A91F] text-4xl font-extrabold text-[#632713]`}
          >
            {user.nama[0]?.toUpperCase()}
          </span>

          <div className="relative min-w-0">
            <span className="inline-block rounded-full bg-[#F8A91F] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#632713]">
              Penjual
            </span>

            <h2
              className={`${H} mt-2 truncate text-2xl font-extrabold text-[#FDE3CF] sm:text-3xl`}
            >
              {user.nama}
            </h2>

            <p className="mt-1 truncate text-sm text-[#FDE3CF]/75">
              {user.email}
            </p>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(99,39,19,0.04)]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#632713]/45">
              Produk aktif
            </p>
            <p className={`${H} mt-1 text-2xl font-extrabold`}>
              {jumlahProduk}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(99,39,19,0.04)]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#632713]/45">
              Bergabung sejak
            </p>
            <p className={`${H} mt-1 text-lg font-extrabold`}>
              {tanggal(user.createdAt)}
            </p>
          </div>
        </section>

        <section className="mt-4 rounded-2xl border-2 border-dashed border-[#EC6426]/30 bg-[#FFF8F2] p-6 text-center">
          <p className="text-sm font-bold">Info toko menyusul</p>
          <p className="mt-1 text-xs text-[#632713]/60">
            Nama toko, nomor HP, dan alamat bisa diatur di sini setelah fitur
            profil lengkap (US-19) selesai.
          </p>
        </section>

        <section className="mt-4 flex flex-col items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(99,39,19,0.04)] sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-sm font-bold">Keluar dari akun</p>
            <p className="mt-0.5 text-xs text-[#632713]/60">
              Kamu perlu masuk lagi untuk membuka dashboard.
            </p>
          </div>

          <LogoutButton />
        </section>
      </div>
    </main>
  );
}