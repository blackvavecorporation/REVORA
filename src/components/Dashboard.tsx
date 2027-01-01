"use client";
import {
  IconCar,
  IconChat,
  IconChart,
  IconCalendar,
  IconSteering,
  IconTag,
  IconMail,
  IconShield,
} from "./Icons";
import { useEffect, useState } from "react";
import { request, useStore } from "./Store";
import { VehicleCard } from "./VehicleCard";
import { fuelOptions, transmissionOptions } from "@/data/vehicles";

type Lead = {
  id: string;
  kind: string;
  status: string;
  created_at: string;
  details: string;
  photos: string;
};
function Stock() {
  const { cars } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <h2>Publish a vehicle</h2>
      <form
        className="form-card"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            const response = await fetch("/api/stock", {
              method: "POST",
              body: new FormData(e.currentTarget),
            });
            if (!response.ok) throw Error((await response.json()).message);
            window.location.reload();
          } catch (e) {
            setError((e as Error).message);
            setBusy(false);
          }
        }}
      >
        <div className="form-grid form-grid--2">
          {[
            "Brand",
            "Model",
            "Variant",
            "Body type",
            "Year",
            "Price",
            "Km",
            "City",
            "State",
          ].map((label) => (
            <label key={label}>
              {label}
              {label === "Price" ? " (INR)" : ""}
              <input
                className="input"
                required
                name={label === "Body type" ? "bodyType" : label.toLowerCase()}
                type={
                  ["Year", "Price", "Km"].includes(label) ? "number" : "text"
                }
              />
            </label>
          ))}
          {[
            ["Fuel", fuelOptions],
            ["Transmission", transmissionOptions],
          ].map(([label, options]) => (
            <label key={String(label)}>
              {label}
              <select className="select" name={String(label).toLowerCase()}>
                {(options as string[]).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Public photos (1–4 JPEG, 8 MB total)
            <input
              className="input"
              type="file"
              name="photos"
              multiple
              required
              accept="image/jpeg"
            />
          </label>
        </div>
        <label>
          <input type="checkbox" required /> I verified this vehicle, its price
          and permission to publish these photos.
        </label>
        <button disabled={busy} className="btn btn--primary">
          Publish
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      <h2>Published cars</h2>
      {cars
        .filter((car) => car.price)
        .map((car) => (
          <div key={car.slug} className="notice notice--spaced">
            {car.brand} {car.model} {car.variant} ·{" "}
            {car.price ? "In stock" : "Catalogue"}
            <button
              className="text-btn"
              onClick={async () => {
                if (confirm("Remove this vehicle from public listings?")) {
                  try {
                    await request("archive", { slug: car.slug });
                    window.location.reload();
                  } catch (e) {
                    alert((e as Error).message);
                  }
                }
              }}
            >
              Archive
            </button>
          </div>
        ))}
    </>
  );
}

export function Dashboard({ admin, view }: { admin: boolean; view: string }) {
  const { session, cars, problem, ready } = useStore();
  const [leads, setLeads] = useState<Lead[]>();
  const [error, setError] = useState("");
  const user = session?.user;
  useEffect(() => {
    if (!session) return;
    if (!user) {
      window.location.replace("/login");
      return;
    }
    if (admin && user.role !== "admin") {
      window.location.replace("/customer");
      return;
    }
    request<Lead[]>(admin ? "enquiries" : "my-enquiries")
      .then(setLeads)
      .catch((e) => setError(e.message));
  }, [admin, user, session]);
  if (!user || (admin && user.role !== "admin"))
    return (
      <p className="container section">{problem || "Checking your account…"}</p>
    );
  const saved = cars.filter((car) => session.saved.includes(car.slug));
  const rows = leads?.filter((row) =>
    view === "sell-requests"
      ? row.kind === "sell"
      : view === "finance"
        ? row.details.includes("Finance Enquiry")
        : view === "exchange"
          ? row.details.includes("Exchange Enquiry")
          : view === "test-drives"
            ? row.details.includes("Test Drive Request")
            : true,
  );
  const overview = view === "customer" || view === "admin";
  const stock = cars.filter((c) => c.price);
  const shortlist = overview ? saved.slice(0, 3) : saved;
  const seen = new Set<string>();
  const picks = cars
    .filter((c) => {
      if (
        !c.featured ||
        session.saved.includes(c.slug) ||
        seen.has(c.images[0]?.src)
      )
        return false;
      seen.add(c.images[0]?.src);
      return true;
    })
    .slice(0, 3);
  const accountPath = (key: string) =>
    key === "customer" || key === "admin"
      ? "/" + key
      : (admin ? "/admin/" : "/customer/") + key;
  const links = admin
    ? ([
        ["admin", "Overview", IconChart],
        ["vehicles", "Vehicles", IconCar],
        ["leads", "Enquiries", IconChat],
      ] as const)
    : ([
        ["customer", "Overview", IconChart],
        ["saved-cars", "Saved cars", IconCar],
        ["enquiries", "Enquiries", IconChat],
        ["test-drives", "Test drives", IconCalendar],
        ["sell-requests", "Sell requests", IconTag],
        ["finance", "Finance", IconShield],
        ["exchange", "Exchange", IconSteering],
      ] as const);
  const metrics = admin
    ? ([
        [IconCar, "In stock", ready ? stock.length : "–", "/admin/vehicles"],
        [IconChat, "Enquiries", leads?.length ?? "–", "/admin/leads"],
        [
          IconMail,
          "New",
          leads?.filter((l) => l.status === "new").length ?? "–",
          "/admin/leads",
        ],
      ] as const)
    : ([
        [
          IconCar,
          "Saved cars",
          ready ? saved.length : "–",
          "/customer/saved-cars",
        ],
        [IconChat, "Enquiries", leads?.length ?? "–", "/customer/enquiries"],
        [
          IconCalendar,
          "Test drives",
          leads?.filter((l) => l.details.includes("Test Drive Request"))
            .length ?? "–",
          "/customer/test-drives",
        ],
      ] as const);
  const pageName = links.find(([key]) => key === view)?.[1] || "Account";
  return (
    <div className="rev-desk">
      <div className="desk-frame">
        <aside className="desk-side">
          <div className="desk-identity">
            <span>
              {user.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>
          <select
            aria-label="Account navigation"
            className="desk-switch"
            value={accountPath(view)}
            onChange={(event) => window.location.assign(event.target.value)}
          >
            {links.map(([key, label]) => (
              <option key={key} value={accountPath(key)}>
                {label}
              </option>
            ))}
            {user.role === "admin" && (
              <option value={admin ? "/customer" : "/admin"}>
                {admin ? "My account" : "Showroom"}
              </option>
            )}
          </select>
          <nav aria-label="Account pages">
            {links.map(([key, label, Icon]) => (
              <a
                key={key}
                href={accountPath(key)}
                aria-current={key === view ? "page" : undefined}
              >
                <Icon />
                {label}
              </a>
            ))}
            {user.role === "admin" && (
              <a href={admin ? "/customer" : "/admin"}>
                <IconShield />
                {admin ? "My account" : "Showroom"}
              </a>
            )}
          </nav>
          <button
            className="desk-out"
            onClick={async () => {
              try {
                await request("logout", {});
                window.location.replace("/login");
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5" />
            </svg>{" "}
            Sign out
          </button>
        </aside>
        <div className="desk-main">
          {overview ? (
            <div className="desk-welcome">
              <p>{admin ? "Showroom" : "My garage"}</p>
              <h1>Welcome, {user.name.trim().split(/\s+/)[0]}</h1>
              <a href={admin ? "/admin/vehicles" : "/buy-cars"}>
                {admin ? "Manage vehicles" : "Explore cars"} <span>→</span>
              </a>
            </div>
          ) : (
            <div className="desk-heading">
              <h1>{pageName}</h1>
              <a href="/buy-cars">Browse cars →</a>
            </div>
          )}
          {overview && (
            <div className="desk-metrics">
              {metrics.map(([Icon, label, count, href]) => (
                <a href={href} key={label}>
                  <span>
                    <Icon />
                  </span>
                  <div>
                    <strong>{count}</strong>
                    <small>{label}</small>
                  </div>
                </a>
              ))}
            </div>
          )}
          {(error || problem) && <p role="alert">{error || problem}</p>}
          {admin && view === "vehicles" ? (
            <div className="desk-panel">
              <Stock />
            </div>
          ) : (
            <>
              {!admin && (overview || view === "saved-cars") && (
                <div className="desk-panel">
                  <div className="desk-heading">
                    <h2>{overview ? "Saved cars" : "Your shortlist"}</h2>
                    {overview && saved.length > 0 && (
                      <a href="/customer/saved-cars">View all →</a>
                    )}
                  </div>
                  {!ready ? (
                    <p>Loading cars…</p>
                  ) : saved.length === 0 ? (
                    <div className="desk-empty">
                      <IconCar />
                      <div>
                        <strong>Start your shortlist</strong>
                        <p>Tap Save on any car to keep it here.</p>
                      </div>
                      <a href="/buy-cars">Browse cars →</a>
                    </div>
                  ) : (
                    <div className="desk-grid">
                      {shortlist.map((car) => (
                        <VehicleCard key={car.slug} vehicle={car} />
                      ))}
                    </div>
                  )}
                </div>
              )}
              {view !== "saved-cars" && (
                <div className="desk-panel">
                  <div className="desk-heading">
                    <h2>{overview ? "Recent enquiries" : "Request history"}</h2>
                    {overview && !!rows?.length && (
                      <a href={admin ? "/admin/leads" : "/customer/enquiries"}>
                        View all →
                      </a>
                    )}
                  </div>
                  {!rows ? (
                    <p>Loading…</p>
                  ) : !rows.length ? (
                    <div className="desk-empty">
                      <IconChat />
                      <div>
                        <strong>No requests yet</strong>
                        <p>
                          {admin
                            ? "New customer messages will appear here."
                            : "Track updates here after you send a request."}
                        </p>
                      </div>
                      {!admin && <a href="/contact">Get in touch →</a>}
                    </div>
                  ) : (
                    (overview ? rows.slice(0, 3) : rows).map((row) => {
                      const data = JSON.parse(row.details);
                      return (
                        <article className="desk-lead" key={row.id}>
                          <h3>
                            {data.vehicleName ||
                              data.categoryLabel ||
                              data.model ||
                              row.kind}
                          </h3>
                          <p>
                            <time>
                              {new Date(
                                row.created_at.replace(" ", "T") + "Z",
                              ).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </time>{" "}
                            <span className="desk-status">{row.status}</span>
                          </p>
                          {admin ? (
                            <>
                              {Object.entries(data).map(([key, value]) => (
                                <p key={key}>
                                  <strong>{key}</strong> {String(value)}
                                </p>
                              ))}
                              {(JSON.parse(row.photos) as string[]).map(
                                (key, i) => (
                                  <a
                                    key={key}
                                    className="text-link"
                                    href={"/api/photo/" + key}
                                  >
                                    Download photo {i + 1}{" "}
                                  </a>
                                ),
                              )}
                              <select
                                className="select"
                                aria-label="Enquiry status"
                                value={row.status}
                                onChange={async (e) => {
                                  const status = e.target.value;
                                  try {
                                    await request("status", {
                                      id: row.id,
                                      status,
                                    });
                                    setLeads((leads) =>
                                      leads?.map((l) =>
                                        l.id === row.id ? { ...l, status } : l,
                                      ),
                                    );
                                  } catch (e) {
                                    setError((e as Error).message);
                                  }
                                }}
                              >
                                {["new", "contacted", "closed"].map((s) => (
                                  <option key={s}>{s}</option>
                                ))}
                              </select>
                            </>
                          ) : (
                            <p>{data.message || data.additionalInfo}</p>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              )}
              {!admin && overview && !!picks.length && (
                <section>
                  <div className="desk-heading">
                    <h2>Explore more cars</h2>
                    <a href="/buy-cars">Full catalogue →</a>
                  </div>
                  <div className="desk-grid">
                    {picks.map((car) => (
                      <VehicleCard key={car.slug} vehicle={car} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
