export type Bindings = {
  INTAKE_SECRET?: string;
  DB: {
    prepare(sql: string): {
      bind(...args: string[]): { run(): Promise<unknown> };
    };
  };
  PHOTOS?: {
    put(
      key: string,
      file: ArrayBuffer,
      options: { httpMetadata: { contentType: string } },
    ): Promise<unknown>;
    delete(keys: string[]): Promise<void>;
  };
};

const reply = (status: number) => new Response(null, { status });

export default {
  async fetch(request: Request, env: Bindings) {
    if (new URL(request.url).pathname !== "/enquiries") return reply(404);
    if (request.method !== "POST") return reply(405);
    if (
      !env.INTAKE_SECRET ||
      request.headers.get("authorization") !== "Bearer " + env.INTAKE_SECRET
    )
      return reply(401);

    // Only the trusted Next.js validator can submit multipart payloads.
    const form = await request.formData().catch(() => null);
    if (!form) return reply(400);
    return storeEnquiry(form, env);
  },
};

export async function storeEnquiry(
  form: FormData,
  env: Bindings,
  owner?: string,
) {
  const kind = String(form.get("kind"));
  const files = form.getAll("photos");
  if (
    !["contact", "vehicle", "sell"].includes(kind) ||
    !form.get(kind === "sell" ? "fullName" : "name") ||
    !form.get(kind === "sell" ? "mobile" : "phone")
  )
    return reply(422);
  if (files.length && !env.PHOTOS) return reply(503);
  if (
    files.length > 4 ||
    files.some(
      (file) =>
        typeof file === "string" ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type),
    )
  )
    return reply(422);
  if ((files as File[]).reduce((total, file) => total + file.size, 0) > 4000000)
    return reply(413);

  const id = crypto.randomUUID();
  const keys: string[] = [];
  const details = Object.fromEntries(
    [...form].filter(
      ([key, value]) =>
        typeof value === "string" && !["kind", "summary"].includes(key),
    ),
  );
  try {
    for (const file of files as File[]) {
      const key = id + "/" + keys.length;
      await env.PHOTOS!.put(key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type },
      });
      keys.push(key);
    }
    const values = [id, kind, JSON.stringify(details), JSON.stringify(keys)];
    if (owner) {
      await env.DB.prepare(
        "INSERT INTO enquiries (id,kind,details,photos,account_id) VALUES (?,?,?,?,?)",
      )
        .bind(...values, owner)
        .run();
    } else {
      await env.DB.prepare(
        "INSERT INTO enquiries (id,kind,details,photos) VALUES (?,?,?,?)",
      )
        .bind(...values)
        .run();
    }
    return reply(201);
  } catch {
    if (keys.length)
      await env
        .PHOTOS!.delete(keys)
        .catch(() => console.error("Photo cleanup failed", id));
    return reply(503);
  }
}
