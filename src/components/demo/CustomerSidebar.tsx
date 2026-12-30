"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardIcon, type IconName } from "./DashboardIcon";

const links: { href: string; label: string; icon: IconName }[] = [
  { href: "/customer", label: "Overview", icon: "overview" },
  { href: "/customer/profile", label: "My Profile", icon: "profile" },
  { href: "/customer/enquiries", label: "My Enquiries", icon: "enquiries" },
  { href: "/customer/saved-cars", label: "Saved Cars", icon: "saved" },
  { href: "/customer/test-drives", label: "Test Drives", icon: "testdrives" },
  { href: "/customer/sell-requests", label: "Sell Requests", icon: "sell" },
  { href: "/customer/finance", label: "Finance", icon: "finance" },
  { href: "/customer/exchange", label: "Exchange", icon: "exchange" },
];

export function CustomerSidebar({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="dashboard-sidebar__nav" aria-label="Customer navigation">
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
      <Link href="/admin" title={collapsed ? "Admin Demo" : undefined} onClick={onNavigate}>
        <span className="dashboard-nav__icon">
          <DashboardIcon name="admin" />
        </span>
        <span className="dashboard-nav__label">Admin Demo</span>
      </Link>
    </nav>
  );
}