"use client";

import { useState } from "react";
import { useDemo } from "@/components/demo/DemoProvider";
import { type DemoVehicleStatus } from "@/data/demo";

const emptyForm = {
  slug: "",
  brand: "",
  model: "",
  variant: "",
  bodyType: "",
  year: "",
  price: "",
  km: "",
  fuel: "Petrol",
  transmission: "Manual",
  color: "",
  city: "",
  state: "",
  insuranceValidTill: "",
  condition: "Good",
  description: "",
  status: "Available" as DemoVehicleStatus,
};

export default function AdminVehiclesPage() {
  const { vehicles, setVehicles, pushToast } = useDemo();
  const [form, setForm] = useState(emptyForm);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.brand || !form.model || !form.year || !form.price) {
      pushToast("Please fill required fields.", "error");
      return;
    }
    const slug =
      editingSlug ||
      `${form.brand}-${form.model}-${Date.now()}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const vehicle = {
      ...vehicles.find((v) => v.slug === editingSlug),
      slug,
      brand: form.brand,
      model: form.model,
      variant: form.variant || "Demo Variant",
      bodyType: form.bodyType || "Sedan",
      year: Number(form.year),
      price: Number(form.price),
      km: Number(form.km) || 0,
      fuel: form.fuel as "Petrol" | "Diesel" | "CNG" | "Hybrid" | "Electric",
      transmission: form.transmission as "Manual" | "Automatic",
      color: form.color || "White",
      location: { city: form.city || "Demo City", state: form.state || "Demo State" },
      registration: null,
      ownership: null,
      insuranceValidTill: form.insuranceValidTill || "To be confirmed",
      condition: form.condition || "Good",
      description: form.description || "Demo vehicle description.",
      features: ["Demo feature"],
      images: [{ src: "/images/cars/hyundai-i20-sportz-1.jpg", alt: "Demo vehicle photo" }],
      featured: false,
      status: form.status,
    } as (typeof vehicles)[number];

    if (editingSlug) {
      setVehicles((prev) => prev.map((v) => (v.slug === editingSlug ? vehicle : v)));
      pushToast("Vehicle updated (demo).");
    } else {
      setVehicles((prev) => [vehicle, ...prev]);
      pushToast("Vehicle added (demo).");
    }
    setForm(emptyForm);
    setEditingSlug(null);
  };

  const edit = (vehicle: (typeof vehicles)[number]) => {
    setEditingSlug(vehicle.slug);
    setForm({
      slug: vehicle.slug,
      brand: vehicle.brand,
      model: vehicle.model,
      variant: vehicle.variant,
      bodyType: vehicle.bodyType,
      year: String(vehicle.year),
      price: String(vehicle.price),
      km: String(vehicle.km),
      fuel: vehicle.fuel,
      transmission: vehicle.transmission,
      color: vehicle.color,
      city: vehicle.location.city,
      state: vehicle.location.state,
      insuranceValidTill: vehicle.insuranceValidTill,
      condition: vehicle.condition,
      description: vehicle.description,
      status: vehicle.status,
    });
  };

  const remove = (slug: string) => {
    if (!window.confirm("Delete this demo vehicle?")) return;
    setVehicles((prev) => prev.filter((v) => v.slug !== slug));
    pushToast("Vehicle deleted (demo).");
  };

  return (
    <div>
      <h1>Vehicle Management (Demo)</h1>
      <form className="form-card" onSubmit={submit}>
        <div className="form-grid form-grid--2">
          <label>Brand<input className="input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required /></label>
          <label>Model<input className="input" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required /></label>
          <label>Year<input className="input" type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required /></label>
          <label>Price<input className="input" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label>
          <label>KM<input className="input" type="number" value={form.km} onChange={(e) => setForm({ ...form, km: e.target.value })} /></label>
          <label>Fuel
            <select className="select" value={form.fuel} onChange={(e) => setForm({ ...form, fuel: e.target.value })}>
              {["Petrol", "Diesel", "CNG", "Hybrid", "Electric"].map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label>Transmission
            <select className="select" value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })}>
              {["Manual", "Automatic"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Insurance validity<input className="input" value={form.insuranceValidTill} onChange={(e) => setForm({ ...form, insuranceValidTill: e.target.value })} />
          </label>
          <label>Condition<input className="input" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} />
          </label>
          <label>Status
            <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as DemoVehicleStatus })}>
              {["Available", "Reserved", "Sold"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">{editingSlug ? "Update Vehicle" : "Add Vehicle"}</button>
          {editingSlug ? <button type="button" className="btn btn--outline" onClick={() => { setEditingSlug(null); setForm(emptyForm); }}>Cancel</button> : null}
        </div>
      </form>

      <h2>Vehicle List</h2>
      <div className="form-grid form-grid--2">
        <input className="input" placeholder="Search vehicles" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option>Available</option>
          <option>Reserved</option>
          <option>Sold</option>
        </select>
      </div>
      <div className="car-grid">
        {vehicles
          .filter((v) => (statusFilter ? v.status === statusFilter : true))
          .filter((v) => (query ? `${v.brand} ${v.model}`.toLowerCase().includes(query.toLowerCase()) : true))
          .map((vehicle) => (
          <div className="car-card" key={vehicle.slug}>
            <div className="car-card__body">
              <h3>{vehicle.brand} {vehicle.model}</h3>
              <p>{vehicle.status} · {vehicle.year} · {vehicle.km} km</p>
              <div className="form-actions">
                <button type="button" className="btn btn--outline btn--sm" onClick={() => edit(vehicle)}>Edit</button>
                <button type="button" className="btn btn--dark btn--sm" onClick={() => remove(vehicle.slug)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}