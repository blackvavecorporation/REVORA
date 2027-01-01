"use client";
import { useStore } from "./Store";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navLinks } from "@/data/site";
import { Logo } from "./Logo";

export function Header() {
  const { session } = useStore();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />

        <nav className="nav" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav__link"
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link
            href={session?.user ? "/customer" : "/login"}
            className="btn btn--outline btn--sm header-cta"
          >
            {session?.user ? "My account" : "Login"}
          </Link>
          <Link
            href="/sell-your-car"
            className="btn btn--primary btn--sm header-cta"
          >
            Sell Your Car
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        className={`mobile-nav${open ? " is-open" : ""}`}
        aria-label="Mobile"
        hidden={!open}
      >
        <div className="container">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="mobile-nav__link"
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href={session?.user ? "/customer" : "/login"}
            className="btn btn--outline mobile-nav__cta"
          >
            {session?.user ? "My account" : "Login"}
          </Link>
          <Link
            href="/sell-your-car"
            className="btn btn--primary mobile-nav__cta"
          >
            Sell Your Car
          </Link>
        </div>
      </nav>
    </header>
  );
}
