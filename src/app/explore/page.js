
import ExploreData from "./ExploreData";
import BackLink from "@/components/BackLink";

export const metadata = { title: "Explore | JRUEK" };

export default function ExplorePage() {
  return (
    	<main className="min-h-screen bg-[#F7F4F0]">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <BackLink
          fallback="/"
          className="mb-4 text-sm font-semibold text-jruek-orange hover:underline"
        >
          ← Kembali
        </BackLink>

        <h1 className="font-heading text-5xl uppercase tracking-wide text-jruek-brown">
          Explore
        </h1>

        <p className="mt-2 text-sm text-jruek-brown/70">
          Kenali makanan fermentasi khas Nusantara sebelum membelinya.
        </p>

        <ExploreData />
      </div>
    </main>
  );
}
