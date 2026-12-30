import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";

export default function TestDrivePage() {
  return (
    <>
      <PageHero eyebrow="Test Drive" title="Request a test drive (demo)." lead="Simulated test drive request. No real booking is made." breadcrumb={[{ label: "Home", href: "/" }, { label: "Test Drive" }]} />
      <section className="section"><div className="container form-card">
        <SimpleEnquiryForm variant="test-drive" />
      </div></section>
    </>
  );
}