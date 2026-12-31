"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useDemoEnquiry } from "./useDemoEnquiry";
import { Field, describedBy } from "./Field";
import { FormStatus } from "./FormStatus";

type Variant = "test-drive" | "finance" | "exchange";

const titles: Record<Variant, string> = {
  "test-drive": "Test Drive Request",
  finance: "Finance Enquiry",
  exchange: "Exchange Enquiry",
};

const sources: Record<Variant, string> = {
  "test-drive": "Test Drive",
  finance: "Finance",
  exchange: "Exchange",
};

export function SimpleEnquiryForm({ variant, vehicle }: { variant: Variant; vehicle?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { phase, errors, message, submit, clearError, resetPhase } = useDemoEnquiry(
    "contact",
    sources[variant],
  );
  const [values, setValues] = useState({ name: "", phone: "", email: "", details: "" });

  const update = (key: keyof typeof values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((prev) => ({ ...prev, [key]: event.target.value }));
    clearError(key);
    if (phase === "error") resetPhase();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase === "submitting") return;
    const form = event.currentTarget;
    const delivered = await submit(form);
    if (delivered) {
      setValues({ name: "", phone: "", email: "", details: "" });
      form.reset();
    }
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="category" value="general-enquiry" />
      <input type="hidden" name="message" value={`${titles[variant]} request. ${vehicle ?? ""} ${values.details}`} />
      <input type="hidden" name="vehicleName" value={vehicle ?? ""} />
      <div className="form-grid form-grid--2">
        <Field id={`${variant}-name`} label="Full Name" required error={errors.name}>
          <input id={`${variant}-name`} name="name" className="input" value={values.name} onChange={update("name")} required />
        </Field>
        <Field id={`${variant}-phone`} label="Mobile Number" required error={errors.phone}>
          <input id={`${variant}-phone`} name="phone" className="input" value={values.phone} onChange={update("phone")} required />
        </Field>
        <Field id={`${variant}-email`} label="Email" required error={errors.email}>
          <input id={`${variant}-email`} name="email" className="input" value={values.email} onChange={update("email")} required />
        </Field>
      </div>
      <Field id={`${variant}-details`} label="Details" optional>
        <textarea id={`${variant}-details`} className="textarea" rows={4} value={values.details} onChange={update("details")} />
      </Field>
      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={phase === "submitting"}>
          {phase === "submitting" ? "Sending…" : `Submit ${titles[variant]}`}
        </button>
      </div>
      <FormStatus phase={phase} message={message} kind="contact" />
    </form>
  );
}
