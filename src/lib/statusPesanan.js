export const URUTAN = ["MENUNGGU", "DIPROSES", "DIKIRIM", "SELESAI"];

export const LABEL = {
  MENUNGGU: "Menunggu",
  DIPROSES: "Diproses",
  DIKIRIM: "Dikirim",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

export const GAYA = {
  MENUNGGU: "bg-[#FFF0CF] text-[#9A6200]",
  DIPROSES: "bg-[#E4EEFF] text-[#1F4FB5]",
  DIKIRIM: "bg-[#EDE4FF] text-[#5B33B5]",
  SELESAI: "bg-[#E3F4E6] text-[#2E7D32]",
  DIBATALKAN: "bg-[#FFE4E1] text-[#B3261E]",
};

const LANJUT = {
  MENUNGGU: ["DIPROSES", "DIBATALKAN"],
  DIPROSES: ["DIKIRIM", "DIBATALKAN"],
  DIKIRIM: ["SELESAI"],
  SELESAI: [],
  DIBATALKAN: [],
};

export function statusBerikut(status) {
  return LANJUT[status] ?? [];
}

export function boleh(dari, ke) {
  return statusBerikut(dari).includes(ke);
}

// Status pesanan = status item yang paling lambat (item dibatalkan tidak dihitung)
export function hitungStatusPesanan(statusItems) {
  const aktif = statusItems.filter((s) => s !== "DIBATALKAN");

  if (aktif.length === 0) return "DIBATALKAN";

  return aktif.reduce((paling, s) =>
    URUTAN.indexOf(s) < URUTAN.indexOf(paling) ? s : paling
  );
}