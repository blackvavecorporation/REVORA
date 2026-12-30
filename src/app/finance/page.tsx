import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";

export default function FinancePage() {
  return (
    <>
      <PageHero eyebrow="Finance" title="Finance enquiry (demo)." lead="Simulated finance enquiry. No real application is submitted." breadcrumb={[{ label: "Home", href: "/" }, { label: "Finance" }]} />
      <section className="section"><div className="container form-card">
        <SimpleEnquiryForm variant="finance" />
      </div></section>
    </>
  );
}