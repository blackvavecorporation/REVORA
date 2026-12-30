import { SimpleEnquiryForm } from "@/components/forms/SimpleEnquiryForm";
import { PageHero } from "@/components/PageHero";

export default function ExchangePage() {
  return (
    <>
      <PageHero eyebrow="Exchange" title="Exchange enquiry (demo)." lead="Simulated exchange enquiry. No real transaction is made." breadcrumb={[{ label: "Home", href: "/" }, { label: "Exchange" }]} />
      <section className="section"><div className="container form-card">
        <SimpleEnquiryForm variant="exchange" />
      </div></section>
    </>
  );
}