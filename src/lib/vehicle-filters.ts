import {
  budgetRanges,
  fuelOptions,
  transmissionOptions,
  type Vehicle,
} from "../data/vehicles";

export const PAGE_SIZE = 18;

export const SORTS = [
  { value: "newest", label: "Year: newest first" },
  { value: "oldest", label: "Year: oldest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "km-asc", label: "Kilometres: lowest first" },
] as const;

export type SortValue = (typeof SORTS)[number]["value"];

export type Filters = {
  q: string;
  brand: string;
  model: string;
  variant: string;
  budget: string;
  year: string;
  fuel: string;
  transmission: string;
  location: string;
};

export const emptyFilters: Filters = {
  q: "",
  brand: "",
  model: "",
  variant: "",
  budget: "",
  year: "",
  fuel: "",
  transmission: "",
  location: "",
};

export type ParamSource = { get(key: string): string | null };

export function readFilters(
  params: ParamSource,
  options: {
    vehicleBrands: string[];
    vehicleLocations: string[];
    vehicleYears: number[];
  },
): Filters {
  const pick = (key: string, allowed: string[]) => {
    const value = params.get(key) ?? "";
    return allowed.includes(value) ? value : "";
  };
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    brand: pick("brand", options.vehicleBrands),
    model: (params.get("model") || "").slice(0, 100),
    variant: (params.get("variant") || "").slice(0, 180),
    budget: pick(
      "budget",
      budgetRanges.map((range) => range.value),
    ),
    year: pick("year", options.vehicleYears.map(String)),
    fuel: pick("fuel", fuelOptions),
    transmission: pick("transmission", transmissionOptions),
    location: pick("location", options.vehicleLocations),
  };
}

export function readSort(params: ParamSource): SortValue {
  const value = params.get("sort");
  return SORTS.some((option) => option.value === value)
    ? (value as SortValue)
    : "newest";
}

export function filterAndSortVehicles(
  filters: Filters,
  sort: SortValue,
  source: Vehicle[],
): Vehicle[] {
  const query = filters.q
    .trim()
    .toLowerCase()
    .replace(/^(mahendra|mahindra and mahindra)\b/, "mahindra")
    .replace(/^maruthi\s*suzuki\b|^marutisuzuki\b/, "maruti suzuki")
    .replace(/^vw\b/, "volkswagen")
    .replace(/^audee\b/, "audi")
    .replace(/^benze?\b/, "mercedes-benz")
    .replace(/^hunday\b/, "hyundai");
  const range = budgetRanges.find((item) => item.value === filters.budget);

  const matched = source.filter((vehicle) => {
    if (filters.brand && vehicle.brand !== filters.brand) return false;
    if (filters.model && filters.model !== vehicle.model) return false;
    if (filters.variant && filters.variant !== vehicle.variant) return false;
    if (
      range &&
      (!vehicle.price ||
        vehicle.price < range.min ||
        (range.max !== null && vehicle.price > range.max))
    )
      return false;
    if (filters.year && String(vehicle.year) !== filters.year) return false;
    if (filters.fuel && vehicle.fuel !== filters.fuel) return false;
    if (filters.transmission && vehicle.transmission !== filters.transmission)
      return false;
    if (
      filters.location &&
      `${vehicle.location.city}, ${vehicle.location.state}` !== filters.location
    )
      return false;
    if (query) {
      const haystack = [
        vehicle.brand,
        vehicle.model,
        vehicle.variant,
        vehicle.bodyType,
        vehicle.fuel,
        vehicle.transmission,
        vehicle.location.city,
        vehicle.location.state,
        ...(vehicle.features || []),
        String(vehicle.year || ""),
      ]
        .join(" ")
        .toLowerCase();
      if (!query.split(/\s+/).every((term) => haystack.includes(term)))
        return false;
    }
    return true;
  });

  const compare = (a: Vehicle, b: Vehicle): number => {
    switch (sort) {
      case "oldest":
        return (a.year || Infinity) - (b.year || Infinity) || a.price - b.price;
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "km-asc":
        return a.km - b.km;
      case "newest":
      default:
        return b.year - a.year || a.price - b.price;
    }
  };

  return [...matched].sort(compare);
}

export function hasActiveFilters(filters: Filters, sort: SortValue): boolean {
  return (
    (Object.keys(emptyFilters) as (keyof Filters)[]).some(
      (key) => filters[key].trim() !== "",
    ) || sort !== "newest"
  );
}

/** Builds the query string (with leading "?") for the current filters and sort. */
export function filterQuery(filters: Filters, sort: SortValue): string {
  const params = new URLSearchParams();
  (Object.keys(emptyFilters) as (keyof Filters)[]).forEach((key) => {
    const value = filters[key].trim();
    if (value) params.set(key, value);
  });
  if (sort !== "newest") params.set("sort", sort);
  const query = params.toString();
  return query ? `?${query}` : "";
}
