import type { Metadata } from "next";
import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Test Drive Request",
  description: `Ask ${siteConfig.name} about test drive options.`,
  path: "/test-drive",
});

export default function TestDrivePage() {
  return (
    <>
      <PageHero
        eyebrow="Test Drive"
        title="Request a test drive."
        lead="This enquiry does not confirm a booking, transaction or application."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Test Drive" }]}
      />
      <section className="section">
        <div className="container form-card">
          <p className="notice notice--spaced">
            {process.env.NEXT_PUBLIC_LIVE_ENQUIRIES?.trim() === "true"
              ? "REVORA will receive and store your details to respond to this request."
              : "Demo only. Your request stays in this browser."}
          </p>
          <SimpleEnquiryForm variant="test-drive" />
        </div>
      </section>
    </>
  );
}