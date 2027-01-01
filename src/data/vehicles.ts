export type FuelType = "Petrol" | "Diesel" | "CNG" | "Hybrid" | "Electric";
export type TransmissionType = "Manual" | "Automatic";

export const fuelOptions: FuelType[] = ["Petrol", "Diesel", "CNG", "Hybrid", "Electric"];
export const transmissionOptions: TransmissionType[] = ["Manual", "Automatic"];

export type BudgetRange = { value: string; label: string; min: number; max: number | null };

export const budgetRanges: BudgetRange[] = [
  { value: "0-1000000", label: "Under ₹10 Lakh", min: 0, max: 1000000 },
  { value: "1000000-2000000", label: "₹10 – 20 Lakh", min: 1000000, max: 2000000 },
  { value: "2000000-4000000", label: "₹20 – 40 Lakh", min: 2000000, max: 4000000 },
  { value: "4000000-", label: "₹40 Lakh and above", min: 4000000, max: null },
];

export type VehicleImage = { src: string; alt: string };

export type Vehicle = {
  slug: string;
  brand: string;
  model: string;
  variant: string;
  bodyType: string;
  year: number;
  referenceYear?: boolean;
  modelLaunch?: number;
  releaseYear?: number;
  source?: string;
  launchSource?: string;
  engineCC?: number;
  price: number;
  km: number;
  fuel: FuelType;
  transmission: TransmissionType;
  color: string;
  location: { city: string; state: string };
  registration: string | null;
  ownership: string | null;
  insuranceValidTill: string;
  condition: string;
  description: string;
  features: string[];
  images: VehicleImage[];
  featured: boolean;
};

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  return inrFormatter.format(value);
}

export function formatKm(value: number): string {
  return `${value.toLocaleString("en-IN")} km`;
}

export function locationLabel(vehicle: Vehicle): string {
  return `${vehicle.location.city}, ${vehicle.location.state}`;
}
