import { Suspense } from "react";
import { QueryCarBrowser } from "@/components/QueryForms";
import type { Metadata } from "next";

import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/data/site";
import { pageMeta } from "@/lib/seo";


export const metadata: Metadata = pageMeta({
  title: "Buy Pre-Owned Cars",
  description: `Buy pre-owned cars on ${siteConfig.name}. Filter second-hand cars by brand, budget, year, fuel type, transmission and location. Check each listing for availability.`,
  path: "/buy-cars",
});

export default function BuyCarsPage() {
  return (
    <>
      <PageHero
        eyebrow="Buy Cars"
        title="Find a pre-owned car that fits your life."
        lead="Use the filters to shortlist cars by brand, budget, year, fuel, transmission and location. Every card shows the key facts upfront, so you can compare at your own pace."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Buy Cars" }]}
        overlap
      />

      <section className="section section--tight buyers-section" aria-label="Pre-owned car listings">
        <div className="container">
          <Suspense fallback={null}><QueryCarBrowser /></Suspense>
        </div>
      </section>
    </>
  );
}
