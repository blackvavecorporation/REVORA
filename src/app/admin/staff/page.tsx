"use client";

import { useState } from "react";
import { useDemo } from "@/components/demo/DemoProvider";
import { type DemoStaff } from "@/data/demo";

const roles = ["Showroom Owner", "Manager", "Sales Executive", "Inventory Staff"] as const;

export default function AdminStaffPage() {
  const { staff, setStaff, pushToast } = useDemo();
  const [form, setForm] = useState<{ name: string; role: (typeof roles)[number]; email: string; status: "Active" | "Inactive" }>({ name: "", role: roles[0], email: "", status: "Active" });
  const [editingId, setEditingId] = useState<string | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name || !form.email) {
      pushToast("Name and email are required.", "error");
      return;
    }
    if (editingId) {
      setStaff((prev) => prev.map((member) => (member.id === editingId ? { ...member, ...form } : member)));
      pushToast("Staff updated (demo).");
    } else {
      const member: DemoStaff = { id: `staff-${Date.now()}`, ...form };
      setStaff((prev) => [member, ...prev]);
      pushToast("Staff added (demo).");
    }
    setForm({ name: "", role: roles[0], email: "", status: "Active" });
    setEditingId(null);
  };

  const edit = (member: DemoStaff) => {
    setEditingId(member.id);
    setForm({ name: member.name, role: member.role, email: member.email, status: member.status });
  };

  const toggleStatus = (id: string) => {
    setStaff((prev) => prev.map((member) => (member.id === id ? { ...member, status: member.status === "Active" ? "Inactive" : "Active" } : member)));
    pushToast("Staff status updated (demo).");
  };

  return (
    <div>
      <h1>Staff Management (Demo)</h1>
      <p>Simulated staff accounts. No real authentication or permissions are implemented.</p>
      <form className="form-card" onSubmit={submit}>
        <div className="form-grid form-grid--2">
          <label>Name<input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email<input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Role
            <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as (typeof roles)[number] })}>
              {roles.map((role) => <option key={role}>{role}</option>)}
            </select>
          </label>
          <label>Status
            <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "Active" | "Inactive" })}>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">{editingId ? "Update Staff" : "Add Staff"}</button>
          {editingId ? <button type="button" className="btn btn--outline" onClick={() => { setEditingId(null); setForm({ name: "", role: roles[0], email: "", status: "Active" }); }}>Cancel</button> : null}
        </div>
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "24px" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Email</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((member) => (
            <tr key={member.id}>
              <td>{member.name}</td>
              <td>{member.role}</td>
              <td>{member.email}</td>
              <td>{member.status}</td>
              <td>
                <button type="button" className="btn btn--outline btn--sm" onClick={() => edit(member)}>Edit</button>
                <button type="button" className="btn btn--dark btn--sm" onClick={() => toggleStatus(member.id)}>Toggle</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}