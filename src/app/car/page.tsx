"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CarDetail } from "@/components/Store";

function Detail() {
  return <CarDetail slug={useSearchParams().get("slug") || ""} />;
}
export default function Page() {
  return (
    <Suspense>
      <Detail />
    </Suspense>
  );
}
