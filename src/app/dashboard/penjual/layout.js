import { redirect } from "next/navigation";
import { ambilSession } from "@/lib/session";

export default async function PenjualLayout({ children }) {
  const session = await ambilSession();

  if (!session) redirect("/login");
  if (session.role !== "PENJUAL") redirect("/dashboard/pembeli");

  return children;
}