"use client";

import { useDemo } from "@/components/demo/DemoProvider";

export default function CustomerProfilePage() {
  const { customers } = useDemo();
  const customer = customers[0];
  return (
    <div>
      <h1>My Profile (Demo)</h1>
      <div className="form-card">
        <p><strong>Name:</strong> {customer.name}</p>
        <p><strong>Email:</strong> {customer.email}</p>
        <p><strong>Phone:</strong> {customer.phone}</p>
        <p><strong>City:</strong> {customer.city}</p>
        <p className="footer-social-note">This is a simulated demo profile. No real account exists.</p>
      </div>
    </div>
  );
}