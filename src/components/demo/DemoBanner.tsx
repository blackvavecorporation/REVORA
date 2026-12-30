"use client";

import Link from "next/link";

export function DemoBanner() {
  return (
    <div className="notice notice--spaced" role="status">
      <strong>Demo mode.</strong> This is a simulated showroom experience. No real customer data, payments or message delivery are used.{" "}
      <Link href="/">Back to public website</Link>
    </div>
  );
}