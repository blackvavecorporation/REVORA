import { createEnquiryHandler } from "../src/lib/enquiry-service";
import { api, account, type Backend } from "./accounts";
import { storeEnquiry } from "./intake";

type Site = Backend & {
  ASSETS: { fetch(request: Request): Promise<Response> };
};
const handlers = new WeakMap<Site, ReturnType<typeof createEnquiryHandler>>();

export default {
  async fetch(request: Request, env: Site) {
    const url = new URL(request.url);
    if (
      url.pathname.startsWith("/images/") ||
      url.pathname === "/og-cover.jpg"
    ) {
      const image = await env.MEDIA.get(url.pathname, "arrayBuffer");
      return image
        ? new Response(image, {
            headers: {
              "Content-Type": "image/jpeg",
              "Cache-Control": "public,max-age=86400",
              "X-Content-Type-Options": "nosniff",
            },
          })
        : new Response(null, { status: 404 });
    }
    if (url.pathname.startsWith("/api/") && url.pathname !== "/api/enquiry") {
      try {
        return await api(request, env);
      } catch {
        return Response.json(
          { message: "Service temporarily unavailable." },
          { status: 503 },
        );
      }
    }
    if (url.pathname !== "/api/enquiry") return env.ASSETS.fetch(request);
    if (request.method !== "POST")
      return new Response(null, { status: 405, headers: { Allow: "POST" } });

    let handle = handlers.get(env);
    if (!handle) {
      handle = createEnquiryHandler({
        env: { ENQUIRY_TRUSTED_PROXY: "true" },
        maxBodyBytes: 4200000,
        persist: async (form, req) =>
          storeEnquiry(
            form,
            {
              DB: env.DB,
              PHOTOS: {
                put: (key, data, opts) =>
                  env.PRIVATE.put(key, data, { metadata: opts.httpMetadata }),
                delete: async (keys) => {
                  await Promise.all(keys.map((key) => env.PRIVATE.delete(key)));
                },
              },
            },
            (await account(req, env))?.id,
          ),
      });
      handlers.set(env, handle);
    }
    const headers = new Headers(request.headers);
    headers.set("x-real-ip", headers.get("cf-connecting-ip") || "unknown");
    return handle(new Request(request, { headers }));
  },
};
