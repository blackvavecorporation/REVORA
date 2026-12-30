"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function AdminOverviewPage() {
  const { vehicles, leads, activities, resetDemo, pushToast } = useDemo();
  const available = vehicles.filter((v) => v.status === "Available").length;
  const reserved = vehicles.filter((v) => v.status === "Reserved").length;
  const sold = vehicles.filter((v) => v.status === "Sold").length;
  const newLeads = leads.filter((l) => l.status === "New").length;
  const pendingFollowups = leads.filter((l) => l.followUpDate).length;

  const stats = [
    { label: "Total Vehicles", value: vehicles.length },
    { label: "Available", value: available },
    { label: "Reserved", value: reserved },
    { label: "Sold", value: sold },
    { label: "Total Enquiries", value: leads.length },
    { label: "New Leads", value: newLeads },
    { label: "Follow-ups Pending", value: pendingFollowups },
  ];

  return (
    <div>
      <div className="dashboard-page-header">
        <div>
          <h1>Admin Dashboard Overview</h1>
          <p>Simulated showroom metrics using demo data only.</p>
        </div>
      </div>
      <div className="stat-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className="stat-card__label">{stat.label}</div>
            <div className="stat-card__value">{stat.value}</div>
          </div>
        ))}
      </div>
      <h2>Recent Enquiries</h2>
      <ul className="trust__list">
        {leads.slice(0, 5).map((lead) => (
          <li className="trust-item" key={lead.id}>
            <div>
              <h3>{lead.customerName}</h3>
              <p>{lead.source} · {lead.status}</p>
            </div>
          </li>
        ))}
      </ul>
      <h2>Recent Activities</h2>
      <ul className="trust__list">
        {activities.map((activity) => (
          <li className="trust-item" key={activity.id}>
            <div>
              <h3>{activity.date}</h3>
              <p>{activity.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <h2>Monthly Sales Overview (demo)</h2>
      <p>January: 2 sales · February: 3 sales · March: 1 sale (sample figures).</p>
      <button type="button" className="btn btn--outline" onClick={() => { resetDemo(); pushToast("Demo data reset."); }}>Reset Demo Data</button>
    </div>
  );
}