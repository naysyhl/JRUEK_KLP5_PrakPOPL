import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
const COOKIE_NAME = "jruek-session";
const TUJUH_HARI = 60 * 60 * 24 * 7;

export async function buatSession(user) {
  const token = await new SignJWT({
    id: user.id,
    role: user.role,
    nama: user.nama,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  const store = await cookies();

  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TUJUH_HARI,
  });
}

export async function ambilSession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

export async function hapusSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}