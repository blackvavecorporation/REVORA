import type { Metadata } from "next";
import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Exchange Enquiry",
  description: `Send a simulated vehicle exchange enquiry to ${siteConfig.name}. This is demo-only and no real transaction is made.`,
  path: "/exchange",
});

export default function ExchangePage() {
  return (
    <>
      <PageHero
        eyebrow="Exchange"
        title="Exchange enquiry (demo)."
        lead="This is a simulated exchange enquiry. No real transaction or message delivery is used."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Exchange" }]}
      />
      <section className="section">
        <div className="container form-card">
          <p className="notice notice--spaced">
            <strong>Demo mode.</strong> Submissions are simulated and stored only in this browser's demo environment.
          </p>
          <SimpleEnquiryForm variant="exchange" />
        </div>
      </section>
    </>
  );
}