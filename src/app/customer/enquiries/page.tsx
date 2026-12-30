"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerEnquiriesPage() {
  const { leads } = useDemo();
  const mine = leads.filter((l) => l.source === "Contact Form" || l.source === "Buy Car");
  return (
    <div>
      <h1>My Enquiries (Demo)</h1>
      {mine.length === 0 ? <p>No enquiries yet.</p> : null}
      {mine.map((lead) => (
        <div className="value-card" key={lead.id}>
          <h3>{lead.enquiryType}</h3>
          <p>{lead.message}</p>
          <p>Status: {lead.status}</p>
        </div>
      ))}
    </div>
  );
}