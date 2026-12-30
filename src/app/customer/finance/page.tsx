"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerFinancePage() {
  const { leads } = useDemo();
  const items = leads.filter((l) => l.source === "Finance");
  return (
    <div>
      <h1>Finance Enquiries (Demo)</h1>
      {items.length === 0 ? <p>No finance enquiries.</p> : null}
      {items.map((lead) => (
        <div className="value-card" key={lead.id}>
          <h3>{lead.customerName}</h3>
          <p>{lead.message}</p>
          <p>Status: {lead.status}</p>
        </div>
      ))}
    </div>
  );
}