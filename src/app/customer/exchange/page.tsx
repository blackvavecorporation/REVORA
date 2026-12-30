"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerExchangePage() {
  const { leads } = useDemo();
  const items = leads.filter((l) => l.source === "Exchange");
  return (
    <div>
      <h1>Exchange Enquiries (Demo)</h1>
      {items.length === 0 ? <p>No exchange enquiries.</p> : null}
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