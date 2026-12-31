import type { Metadata } from "next";
import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Exchange Enquiry",
  description: `Ask ${siteConfig.name} about exchange options.`,
  path: "/exchange",
});

export default function ExchangePage() {
  return (
    <>
      <PageHero
        eyebrow="Exchange"
        title="Exchange enquiry."
        lead="This enquiry does not confirm a booking, transaction or application."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Exchange" }]}
      />
      <section className="section">
        <div className="container form-card">
          <p className="notice notice--spaced">
            {process.env.NEXT_PUBLIC_LIVE_ENQUIRIES?.trim() === "true"
              ? "REVORA will receive and store your details to respond to this request."
              : "Demo only. Your request stays in this browser."}
          </p>
          <SimpleEnquiryForm variant="exchange" />
        </div>
      </section>
    </>
  );
}