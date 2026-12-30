import type { Metadata } from "next";
import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Test Drive Request",
  description: `Request a simulated test drive with ${siteConfig.name}. This is demo-only and no real booking is made.`,
  path: "/test-drive",
});

export default function TestDrivePage() {
  return (
    <>
      <PageHero
        eyebrow="Test Drive"
        title="Request a test drive (demo)."
        lead="This is a simulated test drive request. No real booking, vehicle, or message delivery is used."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Test Drive" }]}
      />
      <section className="section">
        <div className="container form-card">
          <p className="notice notice--spaced">
            <strong>Demo mode.</strong> Submissions are simulated and stored only in this browser's demo environment.
          </p>
          <SimpleEnquiryForm variant="test-drive" />
        </div>
      </section>
    </>
  );
}