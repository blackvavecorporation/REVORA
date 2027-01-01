import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

type Account = { id: string; name: string; email: string; role: string };
type Row = Record<string, string>;
export type Database = {
  prepare(sql: string): {
    bind(...args: string[]): {
      first<T = Row>(): Promise<T | null>;
      all(): Promise<{ results: Row[] }>;
      run(): Promise<{ meta: { changes: number } }>;
    };
  };
};
export type KV = {
  get(key: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
  put(
    key: string,
    data: ArrayBuffer,
    opts: { metadata: { contentType: string } },
  ): Promise<void>;
  delete(key: string): Promise<void>;
};
export type Backend = {
  DB: Database;
  AUTH_PEPPER: string;
  MEDIA: KV;
  PRIVATE: KV;
  AUTH_LIMIT: { limit(key: { key: string }): Promise<{ success: boolean }> };
};
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const cookie = "__Host-revora";
const lifetime = 604800;
const sessionId = (req: Request) =>
  req.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)__Host-revora=([a-f0-9]{64})(?:;|$)/)?.[1];
const json = (data: unknown, status = 200, token?: string) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      ...(token !== undefined
        ? {
            "Set-Cookie":
              cookie +
              "=" +
              token +
              "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" +
              (token ? lifetime : 0),
          }
        : {}),
    },
  });
const error = (message: string, status = 400) => json({ message }, status);

export async function account(req: Request, env: Backend) {
  const token = sessionId(req);
  if (!token) return null;
  return env.DB.prepare(
    "SELECT a.id,name,email,role FROM accounts a JOIN sessions s ON a.id=s.account_id WHERE digest=? AND expires>unixepoch()",
  )
    .bind(digest(token))
    .first<Account>();
}

async function hashPassword(password: string, salt: string, pepper: string) {
  if (!pepper) throw Error("Missing account secret");
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: enc.encode(salt),
      iterations: 100000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return createHmac("sha256", pepper)
    .update(new Uint8Array(bits))
    .digest("hex");
}

export async function api(req: Request, env: Backend) {
  const { pathname, origin } = new URL(req.url);
  const sql = (query: string, ...values: string[]) =>
    env.DB.prepare(query).bind(...values);
  const post = req.method === "POST";
  if (post && pathname === "/api/stock") {
    if (
      req.headers.get("origin") !== origin ||
      (await account(req, env))?.role !== "admin"
    )
      return error("Access denied.", 403);
    if (Number(req.headers.get("content-length") ?? Infinity) > 8500000)
      return error("Maximum upload size is 8 MB.", 413);
    const data = await req.formData();
    const value = (key: string) => String(data.get(key) || "").trim();
    const photos = data.getAll("photos");
    const year = Number(value("year")),
      price = Number(value("price")),
      km = Number(value("km"));
    const [brand, model, variant, bodyType, city, state, fuel, transmission] = [
      "brand",
      "model",
      "variant",
      "bodyType",
      "city",
      "state",
      "fuel",
      "transmission",
    ].map(value);
    if (
      ![brand, model, variant, bodyType, city, state].every(
        (x) => x.length > 0 && x.length <= 80,
      ) ||
      !["Petrol", "Diesel", "CNG", "Electric", "Hybrid"].includes(fuel) ||
      !["Manual", "Automatic"].includes(transmission) ||
      !Number.isInteger(year) ||
      year < 1950 ||
      year > new Date().getFullYear() ||
      !Number.isSafeInteger(price) ||
      price <= 0 ||
      !value("km") ||
      !Number.isSafeInteger(km) ||
      km < 0
    )
      return error("Check the vehicle details.");
    if (!photos.length || photos.length > 4)
      return error("Upload one to four JPEG photos.");
    for (const file of photos) {
      if (
        typeof file === "string" ||
        file.type !== "image/jpeg" ||
        Buffer.from(await file.slice(0, 3).arrayBuffer()).toString("hex") !==
          "ffd8ff"
      )
        return error("Use JPEG photos only.");
    }
    const slug = crypto.randomUUID();
    const images: { src: string; alt: string }[] = [];
    try {
      for (const file of photos as File[]) {
        const src = "/images/stock/" + slug + "-" + images.length + ".jpg";
        await env.MEDIA.put(src, await file.arrayBuffer(), {
          metadata: { contentType: "image/jpeg" },
        });
        images.push({ src, alt: brand + " " + model + " " + variant });
      }
      const car = {
        brand,
        model,
        variant,
        bodyType,
        year,
        price,
        km,
        location: { city, state },
        fuel,
        transmission,
        images,
        featured: true,
      };
      await sql(
        "INSERT INTO cars(slug,data) VALUES(?,?)",
        slug,
        JSON.stringify(car),
      ).run();
      return json({ slug }, 201);
    } catch (e) {
      await Promise.allSettled(images.map((i) => env.MEDIA.delete(i.src)));
      throw e;
    }
  }
  if (
    post &&
    (req.headers.get("origin") !== origin ||
      !req.headers.get("content-type")?.startsWith("application/json"))
  )
    return error("Invalid request origin or format.", 403);
  if (!post && req.method !== "GET") return error("Method not allowed", 405);
  if (pathname === "/api/cars" && !post) {
    // Aggregate in bounded chunks to keep each D1 result row below its size limit.
    const cache = (
      globalThis as typeof globalThis & { caches?: { default?: Cache } }
    ).caches?.default;
    const key = origin + "/api/cars?schema=4";
    const cached = await cache?.match(key);
    if (cached) return cached;
    const rows = await sql(
      "SELECT group_concat(json_set(json_remove(data,'$.source','$.launchSource'),'$.slug',slug)) AS payload FROM cars WHERE published=1 GROUP BY rowid / 100 ORDER BY rowid / 100 DESC",
    ).all();
    const response = new Response(
      "[" + rows.results.map((r) => r.payload).join(",") + "]",
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=0, s-maxage=60",
        },
      },
    );
    if (cache && rows.results.length > 1)
      await cache.put(key, response.clone()).catch(() => {});
    return response;
  }
  if (post && pathname === "/api/logout") {
    await sql(
      "DELETE FROM sessions WHERE digest=?",
      digest(sessionId(req) || ""),
    ).run();
    return json({}, 200, "");
  }
  if (post && Number(req.headers.get("content-length") ?? Infinity) > 8192)
    return error("Request too large.", 413);
  const body = post
    ? ((await req.json().catch(() => null)) as Record<string, unknown>)
    : {};
  const field = (name: string) =>
    typeof body?.[name] === "string" ? (body[name] as string) : "";
  if (post && ["/api/register", "/api/login"].includes(pathname)) {
    const email = field("email").trim().toLowerCase();
    const password = field("password");
    const name = field("name").trim();
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      password.length < 12 ||
      password.length > 128
    )
      return error(
        "Enter a valid email and a password of 12 to 128 characters.",
      );
    for (const key of [
      "ip:" + req.headers.get("cf-connecting-ip"),
      "email:" + digest(email),
    ])
      if (!(await env.AUTH_LIMIT.limit({ key })).success)
        return error("Too many attempts. Try again in a minute.", 429);
    let id: string;
    if (pathname === "/api/register") {
      if (name.length < 2 || name.length > 80) return error("Enter your name.");
      id = crypto.randomUUID();
      const salt = randomBytes(16).toString("hex");
      const hash = await hashPassword(password, salt, env.AUTH_PEPPER);
      const created = await sql(
        "INSERT INTO accounts(id,name,email,salt,password_hash) VALUES(?,?,?,?,?) ON CONFLICT(email) DO NOTHING",
        id,
        name,
        email,
        salt,
        hash,
      ).run();
      if (!created.meta.changes)
        return error("Unable to create this account. Try signing in.", 409);
    } else {
      const user = await sql(
        "SELECT id,salt,password_hash FROM accounts WHERE email=?",
        email,
      ).first();
      const hash = await hashPassword(
        password,
        user?.salt || digest(email).slice(0, 32),
        env.AUTH_PEPPER,
      );
      if (
        !user ||
        !timingSafeEqual(Buffer.from(hash), Buffer.from(user.password_hash))
      )
        return error("Email or password is incorrect.", 401);
      id = user.id;
    }
    const token = randomBytes(32).toString("hex");
    await sql(
      "DELETE FROM sessions WHERE expires<=unixepoch() OR digest=?",
      digest(sessionId(req) || ""),
    ).run();
    await sql(
      "INSERT INTO sessions VALUES(?,?,unixepoch()+604800)",
      digest(token),
      id,
    ).run();
    return json({ ok: true }, 200, token);
  }
  const user = await account(req, env);
  if (pathname === "/api/me" && !post) {
    const saved = user
      ? (
          await sql(
            "SELECT slug FROM favourites WHERE account_id=?",
            user.id,
          ).all()
        ).results.map((r) => r.slug)
      : [];
    return json({ user, saved });
  }
  if (!user) return error("Please sign in.", 401);
  if (pathname === "/api/saved" && post) {
    const slug = field("slug");
    if (
      !(await sql(
        "SELECT slug FROM cars WHERE slug=? AND published=1",
        slug,
      ).first())
    )
      return error("Unknown car.", 404);
    await sql(
      body.saved === true
        ? "INSERT OR IGNORE INTO favourites VALUES(?,?)"
        : "DELETE FROM favourites WHERE account_id=? AND slug=?",
      user.id,
      slug,
    ).run();
    return json({ ok: true });
  }
  if (["/api/enquiries", "/api/my-enquiries"].includes(pathname) && !post) {
    const cols =
      "SELECT id,kind,status,created_at,details,photos FROM enquiries ";
    const rows =
      user.role === "admin" && pathname === "/api/enquiries"
        ? await sql(cols + "ORDER BY rowid DESC LIMIT 100").all()
        : await sql(
            cols + "WHERE account_id=? ORDER BY rowid DESC LIMIT 100",
            user.id,
          ).all();
    return json(rows.results);
  }
  if (user.role !== "admin") return error("Access denied.", 403);
  if (post && pathname === "/api/archive") {
    await sql("UPDATE cars SET published=0 WHERE slug=?", field("slug")).run();
    return json({ ok: true });
  }
  if (
    post &&
    pathname === "/api/status" &&
    ["new", "contacted", "closed"].includes(field("status"))
  ) {
    await sql(
      "UPDATE enquiries SET status=? WHERE id=?",
      field("status"),
      field("id"),
    ).run();
    return json({ ok: true });
  }
  if (pathname.startsWith("/api/photo/") && !post) {
    const key = pathname.slice(11);
    const data = await env.PRIVATE.get(key, "arrayBuffer");
    return data
      ? new Response(data, {
          headers: {
            "Cache-Control": "private,no-store",
            "Content-Type": "application/octet-stream",
            "Content-Disposition": "attachment",
            "X-Content-Type-Options": "nosniff",
          },
        })
      : error("Missing file", 404);
  }
  return error("Not found", 404);
}
