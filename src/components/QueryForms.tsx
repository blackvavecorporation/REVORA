"use client";

import { useSearchParams } from "next/navigation";
import { readFilters, readSort } from "@/lib/vehicle-filters";
import { enquiryCategories } from "@/data/site";
import { useOptions, useStore } from "./Store";
import { CarBrowser } from "./CarBrowser";
import { ContactForm } from "./forms/ContactForm";

export function QueryCarBrowser() {
  const params = useSearchParams();
  const options = useOptions();
  const { ready, problem } = useStore();
  if (!ready || problem) return <p>{problem || "Loading cars…"}</p>;
  const filters = readFilters(params, options);
  const sort = readSort(params);
  const hasStock = options.vehicleLocations.length > 0;
  if (!hasStock) filters.budget = "";
  return (
    <CarBrowser
      initialFilters={filters}
      initialSort={hasStock || sort === "oldest" ? sort : "newest"}
    />
  );
}

export function QueryContactForm() {
  const category = useSearchParams().get("category");
  const selected =
    enquiryCategories.find((item) => item.value === category)?.value ?? "";
  return <ContactForm key={selected} defaultCategory={selected} />;
}
