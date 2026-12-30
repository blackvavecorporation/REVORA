"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerSellRequestsPage() {
  const { leads } = useDemo();
  const items = leads.filter((l) => l.source === "Sell Car");
  return (
    <div>
      <h1>Sell My Car Requests (Demo)</h1>
      {items.length === 0 ? <p>No sell requests.</p> : null}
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