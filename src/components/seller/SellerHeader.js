import Link from "next/link";

const H = "font-[family-name:var(--font-display)]";

const tab = (aktif) =>
  aktif
    ? "flex items-center gap-2 rounded-full bg-[#632713] px-5 py-2 text-sm font-bold text-[#FDE3CF]"
    : "flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-[#632713]/70 transition hover:bg-[#FDE3CF]";

function Tabs({ active, pesananBaru }) {
  return (
    <>
      <Link href="/dashboard/penjual" className={tab(active === "produk")}>
        Produk
      </Link>

      <Link
        href="/dashboard/penjual/pesanan"
        className={tab(active === "pesanan")}
      >
        Pesanan
        {pesananBaru > 0 && (
          <span className="rounded-full bg-[#EC6426] px-2 py-0.5 text-[10px] font-extrabold text-white">
            {pesananBaru}
          </span>
        )}
      </Link>

      <Link
        href="/dashboard/penjual/profil"
        className={`${tab(active === "profil")} sm:hidden`}
      >
        Profil
      </Link>
    </>
  );
}

export default function SellerHeader({
  nama,
  active = "produk",
  pesananBaru = 0,
}) {
  return (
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
          <Tabs active={active} pesananBaru={pesananBaru} />
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-white py-1 pl-1 pr-4 ring-1 ring-[#632713]/10 sm:flex">
            <Link
              href="/dashboard/penjual/profil"
              title="Profil saya"
              aria-label="Buka profil"
              className={`flex h-9 w-9 items-center justify-center rounded-full bg-[#F8A91F] text-sm font-extrabold text-[#632713] transition hover:scale-110 hover:bg-[#EC6426] hover:text-white ${
                active === "profil"
                  ? "ring-2 ring-[#632713] ring-offset-2"
                  : ""
              }`}
            >
              {nama?.[0]?.toUpperCase() ?? "P"}
            </Link>

            <span className="max-w-[120px] truncate text-sm font-bold">
              {nama}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-4 pb-3 md:hidden">
        <Tabs active={active} pesananBaru={pesananBaru} />
      </nav>
    </header>
  );
}