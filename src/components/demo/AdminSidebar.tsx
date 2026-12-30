"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDemoSession } from "@/lib/demo-auth";
import { DashboardIcon, type IconName } from "./DashboardIcon";

const allLinks: { href: string; label: string; icon: IconName; roles: string[] }[] = [
  { href: "/admin", label: "Overview", icon: "overview", roles: ["Admin", "Manager", "Sales Executive", "Inventory Staff"] },
  { href: "/admin/vehicles", label: "Vehicles", icon: "vehicles", roles: ["Admin", "Manager", "Inventory Staff"] },
  { href: "/admin/leads", label: "Leads", icon: "leads", roles: ["Admin", "Manager", "Sales Executive"] },
  { href: "/admin/staff", label: "Staff", icon: "staff", roles: ["Admin", "Manager"] },
  { href: "/admin/settings", label: "Settings", icon: "settings", roles: ["Admin", "Manager"] },
];

export function AdminSidebar({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const session = getDemoSession();
  const role = session?.role ?? "Admin";
  const links = allLinks.filter((link) => link.roles.includes(role));

  return (
    <nav className="dashboard-sidebar__nav" aria-label="Admin navigation">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          title={collapsed ? link.label : undefined}
          aria-current={pathname === link.href ? "page" : undefined}
          onClick={onNavigate}
        >
          <span className="dashboard-nav__icon">
            <DashboardIcon name={link.icon} />
          </span>
          <span className="dashboard-nav__label">{link.label}</span>
        </Link>
      ))}
      <Link href="/customer" title={collapsed ? "Customer Demo" : undefined} onClick={onNavigate}>
        <span className="dashboard-nav__icon">
          <DashboardIcon name="customer" />
        </span>
        <span className="dashboard-nav__label">Customer Demo</span>
      </Link>
    </nav>
  );
}