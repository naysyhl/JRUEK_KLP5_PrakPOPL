import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import LogoutButton from "@/components/auth/LogoutButton";

export const dynamic = "force-dynamic";

const rupiah = (value) =>
  "Rp" + new Intl.NumberFormat("id-ID").format(value);

export default async function DashboardPenjual() {
  const session = await ambilSession();

  const products = await prisma.product.findMany({
    where: { sellerId: session.id },
    orderBy: { id: "asc" },
  });

  return (
    <main className="min-h-screen bg-jruek-cream px-6 py-10 text-jruek-brown">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-jruek-orange">
              Dashboard Penjual
            </p>

            <h1 className="mt-2 text-3xl font-extrabold">
              Halo, {session.nama}
            </h1>
          </div>

          <LogoutButton />
        </div>

        <p className="mt-2 text-sm text-jruek-brown/70">
          Kamu punya {products.length} produk.
        </p>

        {products.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center">
            <p className="font-bold">Belum ada produk</p>
            <p className="mt-1 text-sm text-jruek-brown/60">
              Fitur tambah produk dibuat di langkah berikutnya.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <article
                key={p.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <img
                  src={p.gambar}
                  alt={p.nama}
                  className="aspect-square w-full object-cover"
                />

                <div className="p-4">
                  <p className="text-xs text-jruek-brown/50">{p.daerah}</p>
                  <h2 className="mt-1 font-bold">{p.nama}</h2>
                  <p className="mt-2 font-extrabold">{rupiah(p.harga)}</p>
                  <p className="mt-1 text-xs text-jruek-brown/60">
                    Stok: {p.stok}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}