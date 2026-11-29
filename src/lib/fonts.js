import { Bricolage_Grotesque, Figtree } from "next/font/google";

export const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

export const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
});