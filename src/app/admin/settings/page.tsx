"use client";

import { useState } from "react";
import { demoShowroomSettings } from "@/data/demo";
import { useDemo } from "@/components/demo/DemoProvider";

export default function AdminSettingsPage() {
  const { pushToast } = useDemo();
  const [settings, setSettings] = useState(demoShowroomSettings);

  return (
    <div>
      <h1>Showroom Settings (Demo)</h1>
      <form className="form-card" onSubmit={(e) => { e.preventDefault(); pushToast("Settings saved (demo)."); }}>
        <label>Showroom name<input className="input" value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} /></label>
        <label>Phone<input className="input" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></label>
        <label>Email<input className="input" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} /></label>
        <label>Address<input className="input" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} /></label>
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">Save Settings (Demo)</button>
        </div>
      </form>
      <p className="footer-social-note">All values are demo placeholders. Replace with real business details before production.</p>
    </div>
  );
}