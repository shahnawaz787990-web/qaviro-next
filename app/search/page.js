import { Suspense } from "react";
import SearchResults from "@/components/SearchResults";

export const metadata = {
  title: "Search - QAVIRO",
};

export default function SearchPage() {
  return (
    <section className="section">
      <Suspense fallback={<p>Loading...</p>}>
        <SearchResults />
      </Suspense>
    </section>
  );
}