"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerOverviewPage() {
  const { leads, savedCars, vehicles } = useDemo();
  const saved = vehicles.filter((v) => savedCars.includes(v.slug));
  return (
    <div>
      <div className="dashboard-page-header">
        <div>
          <h1>Customer Dashboard (Demo)</h1>
          <p>This is a simulated demo account. No real login or data is used.</p>
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat-card"><div className="stat-card__label">Saved Cars</div><div className="stat-card__value">{saved.length}</div></div>
        <div className="stat-card"><div className="stat-card__label">My Enquiries</div><div className="stat-card__value">{leads.filter((l) => l.source === "Contact Form").length}</div></div>
        <div className="stat-card"><div className="stat-card__label">Test Drive Requests</div><div className="stat-card__value">{leads.filter((l) => l.source === "Test Drive").length}</div></div>
      </div>
      <h2>Saved Cars</h2>
      <ul>{saved.map((v) => <li key={v.slug}>{v.brand} {v.model}</li>)}</ul>
    </div>
  );
}