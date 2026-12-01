import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import JruekAI from "@/components/JruekAI";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata = {
  title: "Jruek | Makanan Fermentasi Nusantara",
  description:
    "Jruek adalah marketplace makanan fermentasi tradisional Nusantara. Kenali rasa, cerita, dan asal daerahnya.",
  openGraph: {
    title: "Jruek | Makanan Fermentasi Nusantara",
    description:
      "Jelajahi makanan fermentasi dari berbagai daerah Indonesia dan pelajari cerita di baliknya.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <JruekAI />
      </body>
    </html>
  );
}