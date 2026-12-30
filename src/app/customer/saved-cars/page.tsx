"use client";

import Link from "next/link";
import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerSavedCarsPage() {
  const { vehicles, savedCars, toggleSavedCar } = useDemo();
  const saved = vehicles.filter((v) => savedCars.includes(v.slug));
  return (
    <div>
      <h1>Saved Cars (Demo)</h1>
      {saved.length === 0 ? <p>No saved cars yet.</p> : null}
      {saved.map((v) => (
        <div className="value-card" key={v.slug}>
          <h3>{v.brand} {v.model}</h3>
          <p>{v.status}</p>
          <button type="button" className="btn btn--outline btn--sm" onClick={() => toggleSavedCar(v.slug)}>Remove</button>
          <Link href={`/buy-cars/${v.slug}`} className="text-link">View details</Link>
        </div>
      ))}
    </div>
  );
}