"use client";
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
      {cars.filter(car=>!car.source).map((car) => (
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
  const { session, cars, problem } = useStore();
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
  return (
    <section className="container section">
      <div className="section-head">
        <div>
          <p className="eyebrow">{admin ? "Showroom" : "My account"}</p>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
        </div>
        <button
          className="btn btn--outline"
          onClick={async () => {
            try {
              await request("logout", {});
              window.location.replace("/login");
            } catch (e) {
              setError((e as Error).message);
            }
          }}
        >
          Sign out
        </button>
      </div>
      <div className="cta-band__actions">
        <a className="btn btn--outline" href="/customer">
          My account
        </a>
        <a className="btn btn--outline" href="/buy-cars">
          Browse cars
        </a>
        {user.role === "admin" && (
          <>
            <a href="/admin" className="btn btn--outline">
              Manage enquiries
            </a>
            <a href="/admin/vehicles" className="btn btn--outline">
              Manage vehicles
            </a>
          </>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {admin && view === "vehicles" ? (
        <Stock />
      ) : (
        <>
          {!admin && (
            <section className="section">
              <h2>Saved cars ({saved.length})</h2>
              {saved.length === 0 ? (
                <p>Choose Save on a car to add it here.</p>
              ) : (
                <div className="car-grid">
                  {saved.map((car) => (
                    <VehicleCard key={car.slug} vehicle={car} />
                  ))}
                </div>
              )}
            </section>
          )}
          <h2>{admin ? "Showroom enquiries" : "My enquiries"}</h2>
          {!rows ? (
            <p>Loading…</p>
          ) : !rows.length ? (
            <p>No enquiries yet.</p>
          ) : (
            rows.map((row) => {
              const data = JSON.parse(row.details);
              return (
                <article className="form-card" key={row.id}>
                  <h3>
                    {data.vehicleName ||
                      data.categoryLabel ||
                      data.model ||
                      row.kind}
                  </h3>
                  <p>
                    {row.created_at} UTC · {row.status}
                  </p>
                  {admin ? (
                    <>
                      {Object.entries(data).map(([key, value]) => (
                        <p key={key}>
                          <strong>{key}</strong> {String(value)}
                        </p>
                      ))}
                      {(JSON.parse(row.photos) as string[]).map((key, i) => (
                        <a
                          key={key}
                          className="text-link"
                          href={"/api/photo/" + key}
                        >
                          Download photo {i + 1}{" "}
                        </a>
                      ))}
                      <select
                        className="select"
                        aria-label="Enquiry status"
                        value={row.status}
                        onChange={async (e) => {
                          const status = e.target.value;
                          try {
                            await request("status", { id: row.id, status });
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
        </>
      )}
    </section>
  );
}
