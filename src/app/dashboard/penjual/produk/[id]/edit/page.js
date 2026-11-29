import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ambilSession } from "@/lib/session";
import ProductForm from "@/components/seller/ProductForm";
import { display, body } from "@/lib/fonts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Produk | JRUEK" };

export default async function EditProduk({ params }) {
  const { id } = await params;
  const idAngka = Number(id);

  if (!Number.isInteger(idAngka)) notFound();

  const session = await ambilSession();

  const product = await prisma.product.findFirst({
    where: { id: idAngka, sellerId: session.id },
  });

  if (!product) notFound();

  const dataForm = {
    id: product.id,
    nama: product.nama,
    harga: product.harga,
    stok: product.stok,
    daerah: product.daerah,
    kategori: product.kategori,
    deskripsiSingkat: product.deskripsiSingkat,
    gambar: product.gambar,
  };

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen bg-[#F7F4F0] font-[family-name:var(--font-body)] text-[#632713]`}
    >
      <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-8">
        <Link
          href="/dashboard/penjual"
          className="text-sm font-bold text-[#EC6426] hover:text-[#632713]"
        >
          ← Kembali ke dashboard
        </Link>

        <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#EC6426]">
          EDIT PRODUK
        </p>

        <h1 className="mb-6 mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight sm:text-4xl">
          {product.nama}
        </h1>

        <ProductForm product={dataForm} />
      </div>
    </main>
  );
}