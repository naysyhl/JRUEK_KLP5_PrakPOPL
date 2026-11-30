const RAHASIA = ["password", "konfirmasi", "token", "authorization", "cookie"];

function bersihkan(data = {}) {
  const hasil = {};

  for (const [kunci, nilai] of Object.entries(data)) {
    if (RAHASIA.includes(kunci.toLowerCase())) {
      hasil[kunci] = "[DISEMBUNYIKAN]";
      continue;
    }

    if (nilai instanceof Error) {
      hasil[kunci] = {
        nama: nilai.name,
        pesan: nilai.message,
        ...(process.env.NODE_ENV !== "production" && { stack: nilai.stack }),
      };
      continue;
    }

    hasil[kunci] = nilai;
  }

  return hasil;
}

function tulis(level, pesan, data) {
  const baris = JSON.stringify({
    waktu: new Date().toISOString(),
    level,
    pesan,
    ...bersihkan(data),
  });

  if (level === "error") console.error(baris);
  else if (level === "warn") console.warn(baris);
  else console.log(baris);
}

export const logger = {
  debug: (pesan, data) => {
    if (process.env.NODE_ENV !== "production") tulis("debug", pesan, data);
  },
  info: (pesan, data) => tulis("info", pesan, data),
  warn: (pesan, data) => tulis("warn", pesan, data),
  error: (pesan, data) => tulis("error", pesan, data),
};