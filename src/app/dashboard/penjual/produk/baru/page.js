import Link from "next/link";
import ProductForm from "@/components/seller/ProductForm";
import { display, body } from "@/lib/fonts";

export const metadata = { title: "Tambah Produk | JRUEK" };

export default function TambahProduk() {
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
          PRODUK BARU
        </p>

        <h1 className="mb-6 mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight sm:text-4xl">
          Tambah produk fermentasi
        </h1>

        <ProductForm />
      </div>
    </main>
  );
}