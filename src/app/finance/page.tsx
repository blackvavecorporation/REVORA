import type { Metadata } from "next";
import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Finance Enquiry",
  description: `Ask ${siteConfig.name} about finance options.`,
  path: "/finance",
});

export default function FinancePage() {
  return (
    <>
      <PageHero
        eyebrow="Finance"
        title="Finance enquiry."
        lead="This enquiry does not confirm a booking, transaction or application."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Finance" }]}
      />
      <section className="section">
        <div className="container form-card">
          <p className="notice notice--spaced">
            {process.env.NEXT_PUBLIC_LIVE_ENQUIRIES?.trim() === "true"
              ? "REVORA will receive and store your details to respond to this request."
              : "Demo only. Your request stays in this browser."}
          </p>
          <SimpleEnquiryForm variant="finance" />
        </div>
      </section>
    </>
  );
}