"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { type Vehicle, locationLabel } from "@/data/vehicles";
import { VehicleCard } from "./VehicleCard";
import { Gallery } from "./Gallery";
import { VehicleEnquiryForm } from "./forms/VehicleEnquiryForm";
import Link from "next/link";

type User = { name: string; email: string; role: "admin" | "customer" };
type Session = { user: User | null; saved: string[] };
export async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const data = await response.json().catch(() => null);
  if (!response.ok || !data)
    throw Error(data?.message || "Service unavailable. Please try again.");
  return data;
}
const Context = createContext<{
  session?: Session;
  cars: Vehicle[];
  ready: boolean;
  problem: string;
  save: (slug: string) => void;
}>({ cars: [], ready: false, problem: "", save: () => {} });
export function Store({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>();
  const [cars, setCars] = useState<Vehicle[]>([]);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    request<Session>("me")
      .then(setSession)
      .catch((e) => setProblem(e.message));
    request<Vehicle[]>("cars")
      .then((rows) =>
        setCars(
          rows.map((car) => ({
            ...car,
            location: car.location || { city: "India", state: "" },
            price: car.price || 0,
            km: car.km || 0,
          })),
        ),
      )
      .catch((e) => setProblem(e.message))
      .finally(() => setReady(true));
    const refresh = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, []);
  async function save(slug: string) {
    if (!session?.user) {
      window.location.assign("/login");
      return;
    }
    const saved = !session.saved.includes(slug);
    try {
      await request("saved", { slug, saved });
      setSession(
        (prev) =>
          prev && {
            ...prev,
            saved: saved
              ? [...new Set([...prev.saved, slug])]
              : prev.saved.filter((s) => s !== slug),
          },
      );
    } catch (e) {
      window.alert((e as Error).message);
    }
  }
  return (
    <Context.Provider value={{ session, cars, ready, problem, save }}>
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  return useContext(Context);
}
export function useOptions() {
  const { cars } = useStore();
  return {
    vehicleBrands: [...new Set(cars.map((v) => v.brand))].sort(),
    vehicleYears: [...new Set(cars.map((v) => v.year))].sort((a, b) => b - a),
    vehicleLocations: [
      ...new Set(cars.filter((v) => v.price).map(locationLabel)),
    ].sort(),
  };
}
export function Featured() {
  const { cars, problem, ready } = useStore();
  if (!ready || problem)
    return <p role="status">{problem || "Loading cars…"}</p>;
  return (
    <>
      {cars
        .filter((v) => v.featured)
        .slice(0, 6)
        .map((vehicle) => (
          <VehicleCard key={vehicle.slug} vehicle={vehicle} />
        ))}
    </>
  );
}
export function CarDetail({ slug }: { slug: string }) {
  const { cars, ready, problem, save, session } = useStore();
  const car = cars.find((v) => v.slug === slug);
  if (!car)
    return (
      <section className="container section">
        <p>{problem || (!ready ? "Loading…" : "This car is unavailable.")}</p>
        <Link href="/buy-cars">Browse cars</Link>
      </section>
    );
  const title = [car.brand, car.model, car.variant].join(" ");
  return (
    <section className="container section">
      <Link href="/buy-cars">← All cars</Link>
      <h1>{title}</h1>
      <p>
        {car.year} · {car.fuel} · {car.transmission} · {car.bodyType}
      </p>
      <Gallery key={slug} images={car.images} label={title} />
      <div className="notice notice--spaced">
        {car.price
          ? "₹" +
            car.price.toLocaleString("en-IN") +
            " · " +
            car.km.toLocaleString("en-IN") +
            " km · " +
            locationLabel(car)
          : "Indian model reference. Photos are illustrative. Ask about available cars."}
      </div>
      <button className="btn btn--outline" onClick={() => save(slug)}>
        {session?.saved.includes(slug) ? "Remove from saved" : "Save car"}
      </button>
      <div className="form-card" id="enquiry">
        <h2>Enquire about this car</h2>
        <VehicleEnquiryForm vehicleSlug={slug} vehicleName={title} />
      </div>
    </section>
  );
}
