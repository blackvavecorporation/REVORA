"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerTestDrivesPage() {
  const { leads } = useDemo();
  const items = leads.filter((l) => l.source === "Test Drive");
  return (
    <div>
      <h1>Test Drive Requests (Demo)</h1>
      {items.length === 0 ? <p>No test drive requests.</p> : null}
      {items.map((lead) => (
        <div className="value-card" key={lead.id}>
          <h3>{lead.interestedVehicle}</h3>
          <p>{lead.message}</p>
          <p>Status: {lead.status}</p>
        </div>
      ))}
    </div>
  );
}