import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { api, type Backend } from "../cloudflare/accounts";

test("D1 customer sessions isolate favourites, reject role injection and expire on logout", async () => {
  const db = new DatabaseSync(":memory:");
  for (const migration of ["0001_intake", "0002_accounts"]) {
    db.exec(
      readFileSync("cloudflare/migrations/" + migration + ".sql", "utf8"),
    );
  }
  const env = {
    AUTH_PEPPER: "test-only",
    AUTH_LIMIT: { limit: async () => ({ success: true }) },
    DB: {
      prepare: (sql: string) => ({
        bind: (...args: string[]) => ({
          first: async () => db.prepare(sql).get(...args),
          all: async () => ({ results: db.prepare(sql).all(...args) }),
          run: async () => ({ meta: db.prepare(sql).run(...args) }),
        }),
      }),
    },
  } as unknown as Backend;
  const origin = "https://revora.test";
  const call = async (path: string, cookie = "", data?: object) => {
    const body = JSON.stringify(data);
    return api(
      new Request(origin + "/api/" + path, {
        method: data ? "POST" : "GET",
        body,
        headers: {
          origin,
          cookie,
          "content-type": "application/json",
          "content-length": String(body?.length || 0),
        },
      }),
      env,
    );
  };
  const credentials = {
    email: "test@example.invalid",
    name: "Test Account",
    password: "sample password for tests",
    role: "admin",
  };
  const first = await call("register", "", credentials);
  const header = first.headers.get("set-cookie")!;
  assert.match(header, /HttpOnly; Secure; SameSite=Lax/);
  const cookie = header.split(";")[0];
  assert.equal(db.prepare("SELECT role FROM accounts").get()?.role, "customer");
  assert.notEqual(
    db.prepare("SELECT password_hash FROM accounts").get()?.password_hash,
    credentials.password,
  );
  assert.equal((await call("register", "", credentials)).status, 409);
  assert.equal((await call("archive", cookie, {})).status, 403);
  assert.equal(
    (await call("status", cookie, { status: "closed" })).status,
    403,
  );
  const slug = "hyundai-i20-sportz";
  assert.equal(
    (await call("saved", cookie, { slug, saved: true })).status,
    200,
  );
  const second = await call("register", "", {
    ...credentials,
    email: "other@example.invalid",
  });
  const other = second.headers.get("set-cookie")!.split(";")[0];
  assert.deepEqual((await (await call("me", other)).json()).saved, []);
  await call("logout", cookie, {});
  assert.equal((await call("saved", cookie, { slug })).status, 401);
  assert.equal(
    (await call("login", "", { ...credentials, password: "wrong password!" }))
      .status,
    401,
  );
  const login = await call("login", "", credentials);
  const fresh = login.headers.get("set-cookie")!.split(";")[0];
  assert.deepEqual((await (await call("me", fresh)).json()).saved, [slug]);
  db.exec("UPDATE sessions SET expires=0");
  assert.equal((await call("my-enquiries", fresh)).status, 401);
  db.close();
});

test("Indian catalogue keeps references distinct from dealer stock and model debuts distinct from releases", async () => {
  const db = new DatabaseSync(":memory:");
  for (const name of [
    "0001_intake",
    "0002_accounts",
    "0003_india_catalogue",
    "0004_catalogue_images",
  ])
    db.exec(readFileSync("cloudflare/migrations/" + name + ".sql", "utf8"));
  const env = {
    DB: {
      prepare: (query: string) => ({
        bind: () => ({
          all: async () => ({ results: db.prepare(query).all() }),
        }),
      }),
    },
  } as unknown as Backend;
  const response = await api(new Request("https://revora.test/api/cars"), env);
  const cars = (await response.json()) as Array<{
    brand: string;
    model: string;
    slug: string;
    price?: number;
    source?: string;
    releaseYear?: number;
    modelLaunch?: number;
    launchSource?: string;
    features: string[];
    images: { src: string }[];
  }>;
  assert.equal(cars.length, 2125);
  assert.equal(new Set(cars.map((c) => c.slug)).size, cars.length);
  for (const brand of [
    "Tata",
    "Mahindra",
    "Kia",
    "Maruti Suzuki",
    "Volkswagen",
    "Skoda",
    "Honda",
    "Hyundai",
    "Ford",
    "Toyota",
    "BMW",
    "Audi",
    "Mercedes-Benz",
  ])
    assert.ok(
      cars.some((c) => c.brand === brand),
      brand,
    );
  for (const car of cars) {
    assert.equal(car.price, undefined);
    assert.equal(car.source, undefined);
    assert.equal(car.launchSource, undefined);
    assert.ok(car.images[0].src.startsWith("/images/"));
    assert.ok(Array.isArray(car.features));
    if (car.modelLaunch) assert.ok(!car.releaseYear);
  }
  assert.ok(cars.some((c) => c.model === "EcoSport" && c.releaseYear === 2017));
  assert.ok(cars.some((c) => c.model === "Nexon" && c.modelLaunch === 2017));
  db.close();
});
