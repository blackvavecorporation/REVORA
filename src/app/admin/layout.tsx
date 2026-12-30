"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { DemoProvider, useDemo } from "@/components/demo/DemoProvider";
import { AdminSidebar } from "@/components/demo/AdminSidebar";
import { DemoBanner } from "@/components/demo/DemoBanner";
import { getDemoSession, logoutDemo, dashboardPathForRole } from "@/lib/demo-auth";
import { DashboardIcon } from "@/components/demo/DashboardIcon";

function Toasts() {
  const { toasts, dismissToast } = useDemo();
  return (
    <div aria-live="polite">
      {toasts.map((toast) => (
        <button key={toast.id} type="button" className="notice notice--spaced" onClick={() => dismissToast(toast.id)}>
          {toast.message}
        </button>
      ))}
    </div>
  );
}

function SessionBar() {
  const router = useRouter();
  const [session, setSession] = useState<ReturnType<typeof getDemoSession>>(null);
  useEffect(() => {
    setSession(getDemoSession());
  }, []);
  if (!session) return null;
  return (
    <div className="dashboard-topbar__actions">
      <span className="badge badge--muted">{session.role}</span>
      <button type="button" className="btn btn--outline btn--sm" onClick={() => { logoutDemo(); window.location.href = "/login"; }}>Logout</button>
      <button type="button" className="btn btn--outline btn--sm" onClick={() => { logoutDemo(); window.location.reload(); }}>Reset Session</button>
    </div>
  );
}

const COLLAPSE_KEY = "revora-admin-sidebar-collapsed";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "true");
    } catch {}
  }, []);

  useEffect(() => {
    const session = getDemoSession();
    if (!session) {
      window.location.replace("/login");
      return;
    }
    if (session.role === "Customer") {
      window.location.replace(dashboardPathForRole(session.role));
      return;
    }
    const adminRoles = ["Admin", "Manager", "Sales Executive", "Inventory Staff"];
    if (!adminRoles.includes(session.role)) {
      window.location.replace("/login");
      return;
    }
    const allowed: Record<string, string[]> = {
      "/admin": adminRoles,
      "/admin/vehicles": ["Admin", "Manager", "Inventory Staff"],
      "/admin/leads": ["Admin", "Manager", "Sales Executive"],
      "/admin/staff": ["Admin", "Manager"],
      "/admin/settings": ["Admin", "Manager"],
    };
    const route = Object.keys(allowed)
      .sort((a, b) => b.length - a.length)
      .find((key) => pathname === key || pathname.startsWith(`${key}/`));
    if (route && !allowed[route].includes(session.role)) {
      window.location.replace("/admin");
    }
  }, [router, pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      const next = !value;
      try {
        localStorage.setItem(COLLAPSE_KEY, String(next));
      } catch {}
      return next;
    });
  };

  return (
    <DemoProvider>
      <div className={`dashboard-shell${collapsed ? " is-collapsed" : ""}`}>
        {open ? <button type="button" className="dashboard-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} /> : null}
        <aside className={`dashboard-sidebar${open ? " is-open" : ""}`} id="admin-sidebar">
          <div className="dashboard-sidebar__brand">
            <span style={{ fontWeight: 800, color: "#fff" }}>REVORA</span>
          </div>
          <p className="dashboard-sidebar__role">Admin demo</p>
          <button type="button" className="dashboard-sidebar__close" aria-label="Close navigation" onClick={() => setOpen(false)}>
            ×
          </button>
          <AdminSidebar collapsed={collapsed} onNavigate={() => setOpen(false)} />
          <div className="dashboard-sidebar__footer">
            <p className="dashboard-sidebar__role">Demo mode</p>
          </div>
        </aside>
        <div className="dashboard-main">
          <header className="dashboard-topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                type="button"
                className="dashboard-menu-toggle"
                onClick={() => setOpen((value) => !value)}
                aria-label="Toggle navigation"
                aria-expanded={open}
                aria-controls="admin-sidebar"
              >
                ☰
              </button>
              <button
                type="button"
                className="dashboard-collapse-toggle"
                onClick={toggleCollapsed}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
                aria-controls="admin-sidebar"
              >
                {collapsed ? "›" : "‹"}
              </button>
              <span className="dashboard-topbar__title">Admin Dashboard</span>
            </div>
            <SessionBar />
          </header>
          <div className="dashboard-content">
            {children}
            <Toasts />
          </div>
        </div>
      </div>
    </DemoProvider>
  );
}