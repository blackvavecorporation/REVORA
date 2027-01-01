"use client";

import Image from "next/image";
import Link from "next/link";
import { formatINR, formatKm, locationLabel, type Vehicle } from "@/data/vehicles";
import { IconCalendar, IconFuel, IconGauge, IconGear, IconPin } from "./Icons";
import { useStore } from "./Store";

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const title = `${vehicle.brand} ${vehicle.model}`;
  const href = `/car?slug=${vehicle.slug}`;
  const { session, save: toggleSavedCar } = useStore();
  const saved = session?.saved.includes(vehicle.slug);

  return (
    <article className="car-card">
      <div className="car-card__media">
        <Image
          src={vehicle.images[0].src}
          alt={vehicle.images[0].alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 390px"
        />
        <span className="car-card__badge">{vehicle.price ? "In stock" : "Catalogue"}</span>
        <button type="button" className="btn btn--outline btn--sm car-save" onClick={() => toggleSavedCar(vehicle.slug)} aria-pressed={saved}>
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
            <IconGauge /> {vehicle.price ? formatKm(vehicle.km) : "India"}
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
            <IconPin /> {vehicle.price ? locationLabel(vehicle) : "Indian market"}
          </span>
        </div>
        <div className="car-card__foot">
          <p className="car-card__price">{vehicle.price ? formatINR(vehicle.price) : "Enquire"}</p>
          <Link href={href} className="car-card__link" aria-label={`View details of ${vehicle.year} ${title}`}>
            View Details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
