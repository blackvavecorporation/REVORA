"use client";

import { useSearchParams } from "next/navigation";
import { readFilters, readSort } from "@/lib/vehicle-filters";
import { enquiryCategories } from "@/data/site";
import { CarBrowser } from "./CarBrowser";
import { ContactForm } from "./forms/ContactForm";

export function QueryCarBrowser() {
  const params = useSearchParams();
  return <CarBrowser initialFilters={readFilters(params)} initialSort={readSort(params)} />;
}

export function QueryContactForm() {
  const category = useSearchParams().get("category");
  const selected = enquiryCategories.find(item => item.value === category)?.value ?? "";
  return <ContactForm key={selected} defaultCategory={selected} />;
}
