import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import SellerHeader from "@/components/seller/SellerHeader";
import PesananPenjual from "@/components/seller/PesananPenjual";
import { display, body } from "@/lib/fonts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pesanan Masuk | JRUEK" };

export default async function HalamanPesanan() {
  const session = await ambilSession();

  const pesananBaru = await prisma.orderItem.count({
    where: { status: "MENUNGGU", product: { sellerId: session.id } },
  });

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen bg-[#F7F4F0] font-[family-name:var(--font-body)] text-[#632713]`}
    >
      <SellerHeader
        nama={session.nama}
        active="pesanan"
        pesananBaru={pesananBaru}
      />

      <PesananPenjual />
    </main>
  );
}