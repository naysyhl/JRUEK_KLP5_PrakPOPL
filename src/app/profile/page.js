import Link from "next/link";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/auth/LogoutButton";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profil Saya | Jruek",
};

function formatTanggal(tanggal) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(tanggal));
}

export default async function ProfilePage() {
  const session = await ambilSession();

  // Belum login -> ke halaman login.
  if (!session) redirect("/login");

  // Penjual punya dashboard sendiri.
  if (session.role === "PENJUAL") redirect("/dashboard/penjual");

  const userId = Number(session.id);

  // Ambil data akun terbaru dari database.
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      nama: true,
      email: true,
      createdAt: true,
    },
  });

  // Session masih ada tapi akunnya sudah tidak ada.
  if (!user) redirect("/login");

  const jumlahPesanan = await prisma.order.count({
    where: { userId },
  });

  return (
    <main className="min-h-screen bg-[#F7F4F0] px-5 py-12 text-[#632713]">
      <div className="pembatas-anyaman -mx-5 -mt-12 mb-10" aria-hidden="true" />

      <div className="mx-auto max-w-2xl">
        <Link
          href="/dashboard/pembeli"
          className="text-sm font-semibold text-[#EC6426] hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <h1 className="font-heading mt-6 text-3xl font-bold">Profil Saya</h1>

        {/* Kartu identitas */}
        <section className="mt-6 rounded-3xl border border-[#F1D8C8] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F8A91F] text-2xl font-extrabold text-[#632713]">
              {user.nama.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <h2 className="font-heading truncate text-xl font-bold">{user.nama}</h2>

              <span className="mt-1 inline-block rounded-full bg-[#FDE3CF] px-3 py-1 text-xs font-bold text-[#EC6426]">
                Pembeli
              </span>
            </div>
          </div>

          <dl className="mt-8 space-y-4 text-sm">
            <div className="flex justify-between gap-4 border-b border-[#F1E5DC] pb-4">
              <dt className="text-[#8A6859]">Nama</dt>
              <dd className="text-right font-semibold">{user.nama}</dd>
            </div>

            <div className="flex justify-between gap-4 border-b border-[#F1E5DC] pb-4">
              <dt className="text-[#8A6859]">Email</dt>
              <dd className="break-all text-right font-semibold">
                {user.email}
              </dd>
            </div>

            <div className="flex justify-between gap-4 border-b border-[#F1E5DC] pb-4">
              <dt className="text-[#8A6859]">Bergabung sejak</dt>
              <dd className="text-right font-semibold">
                {formatTanggal(user.createdAt)}
              </dd>
            </div>

            <div className="flex justify-between gap-4">
              <dt className="text-[#8A6859]">Total pesanan</dt>
              <dd className="text-right font-semibold">{jumlahPesanan}</dd>
            </div>
          </dl>
        </section>

        {/* Pintasan */}
        <section className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            href="/pesanan"
            className="rounded-xl bg-[#EC6426] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#D9531B]"
          >
            Pesanan Saya
          </Link>

          <Link
            href="/cart"
            className="rounded-xl border border-[#E8D7CC] bg-white px-5 py-3 text-center font-semibold transition hover:bg-[#F7F4F0]"
          >
            Keranjang
          </Link>

          <Link
            href="/bantuan"
            className="rounded-xl border border-[#E8D7CC] bg-white px-5 py-3 text-center font-semibold transition hover:bg-[#F7F4F0]"
          >
            Bantuan
          </Link>

          <LogoutButton className="rounded-xl border border-red-200 bg-white px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50" />
        </section>
      </div>
    </main>
  );
}