"use client";

import { useCallback, useState } from "react";
import { validateEnquiry, type FieldErrors, type EnquiryKind } from "@/lib/validation";
import { useDemo } from "@/components/demo/DemoProvider";
import type { DemoLead } from "@/data/demo";

export type DemoFormPhase = "idle" | "submitting" | "delivered" | "error";

import { useEnquiry } from "./useEnquiry";

export function useDemoEnquiry(kind: EnquiryKind, source: string) {
  const live = useEnquiry(kind);
  const demo = useSimulatedEnquiry(kind, source);
  return process.env.NEXT_PUBLIC_LIVE_ENQUIRIES?.trim() === "true" ? live : demo;
}

function useSimulatedEnquiry(kind: EnquiryKind, source: string) {
  const { addLead, pushToast } = useDemo();
  const [phase, setPhase] = useState<DemoFormPhase>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");

  const clearError = useCallback((name: string) => {
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const submit = useCallback(
    async (form: HTMLFormElement, extras?: { photos?: File[] }): Promise<boolean> => {
      const formData = new FormData(form);
      formData.set("kind", kind);
      const raw: Record<string, unknown> = {};
      for (const [key, value] of formData.entries()) {
        if (typeof value === "string") raw[key] = value;
      }
      setPhase("submitting");
      setErrors({});
      setMessage("");

      // Simulate network delay for demo realism.
      await new Promise((resolve) => setTimeout(resolve, 400));

      const result = validateEnquiry(kind, raw);
      if (Object.keys(result.errors).length > 0) {
        setErrors(result.errors);
        setMessage("Please check the highlighted fields and try again.");
        setPhase("error");
        return false;
      }

      const data = result.data;
      const name = data.name || data.fullName || "Demo Customer";
      const email = data.email || "demo@example.com";
      const phone = data.phone || data.mobile || "+91 98765 00000";
      const lead: DemoLead = {
        id: `lead-${Date.now()}`,
        customerName: name,
        phone,
        email,
        interestedVehicle: data.vehicleName || data.model || undefined,
        enquiryType: kind === "sell" ? "Selling a Car" : kind === "vehicle" ? "Buying a Car" : "Contact",
        source: source as DemoLead["source"],
        message: data.message || data.additionalInfo || "Demo enquiry submitted.",
        createdDate: new Date().toISOString().slice(0, 10),
        assignedTo: "Demo Sales Executive",
        status: "New",
        followUpDate: "",
        notes: ["Created from public demo form."],
        timeline: [{ date: new Date().toISOString().slice(0, 10), text: "Demo lead created from website form." }],
      };
      addLead(lead);
      setPhase("delivered");
      pushToast("Demo enquiry recorded. No real message was sent.");
      return true;
    },
    [kind, source, addLead, pushToast],
  );

  const resetPhase = useCallback(() => {
    setPhase("idle");
    setMessage("");
  }, []);

  return { phase, errors, message, submit, clearError, resetPhase };
}
