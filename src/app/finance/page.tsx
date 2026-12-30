import type { Metadata } from "next";
import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Finance Enquiry",
  description: `Send a simulated finance enquiry to ${siteConfig.name}. This is demo-only and no real application is submitted.`,
  path: "/finance",
});

export default function FinancePage() {
  return (
    <>
      <PageHero
        eyebrow="Finance"
        title="Finance enquiry (demo)."
        lead="This is a simulated finance enquiry. No real application, approval, or message delivery is used."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Finance" }]}
      />
      <section className="section">
        <div className="container form-card">
          <p className="notice notice--spaced">
            <strong>Demo mode.</strong> Submissions are simulated and stored only in this browser's demo environment.
          </p>
          <SimpleEnquiryForm variant="finance" />
        </div>
      </section>
    </>
  );
}