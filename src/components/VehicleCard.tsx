"use client";

import Image from "next/image";
import Link from "next/link";
import { formatINR, formatKm, locationLabel, type Vehicle } from "@/data/vehicles";
import { IconCalendar, IconFuel, IconGauge, IconGear, IconPin } from "./Icons";
import { useDemo } from "./demo/DemoProvider";

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const title = `${vehicle.brand} ${vehicle.model}`;
  const href = `/buy-cars/${vehicle.slug}`;
  const { savedCars, toggleSavedCar } = useDemo();
  const saved = savedCars.includes(vehicle.slug);

  return (
    <article className="car-card">
      <div className="car-card__media">
        <Image
          src={vehicle.images[0].src}
          alt={vehicle.images[0].alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 390px"
        />
        <span className="car-card__badge">Demo listing</span>
        <button type="button" className="text-btn" onClick={() => toggleSavedCar(vehicle.slug)} aria-pressed={saved}>
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      <div className="car-card__body">
        <h3 className="car-card__title">
          <Link href={href}>{title}</Link>
        </h3>
        <p className="car-card__variant">
          {vehicle.variant} · {vehicle.bodyType}
        </p>
        <div className="car-card__meta">
          <span>
            <IconCalendar /> {vehicle.year}
          </span>
          <span>
            <IconGauge /> {formatKm(vehicle.km)}
          </span>
        </div>
        <div className="car-card__meta">
          <span>
            <IconFuel /> {vehicle.fuel}
          </span>
          <span>
            <IconGear /> {vehicle.transmission}
          </span>
        </div>
        <div className="car-card__meta">
          <span>
            <IconPin /> {locationLabel(vehicle)}
          </span>
        </div>
        <div className="car-card__foot">
          <p className="car-card__price">{formatINR(vehicle.price)}</p>
          <Link href={href} className="car-card__link" aria-label={`View details of ${vehicle.year} ${title}`}>
            View Details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
