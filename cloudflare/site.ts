import { createEnquiryHandler } from "../src/lib/enquiry-service";
import { storeEnquiry, type Bindings } from "./intake";

type Site = Bindings & { ASSETS: { fetch(request: Request): Promise<Response> } };
const handlers = new WeakMap<Site, ReturnType<typeof createEnquiryHandler>>();

export default {
  async fetch(request: Request, env: Site) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/enquiry") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });

    let handle = handlers.get(env);
    if (!handle) {
      handle = createEnquiryHandler({
        env: { ENQUIRY_TRUSTED_PROXY: "true" },
        maxBodyBytes: 4200000,
        persist: form => storeEnquiry(form, env),
      });
      handlers.set(env, handle);
    }
    const headers = new Headers(request.headers);
    headers.set("x-real-ip", headers.get("cf-connecting-ip") || "unknown");
    return handle(new Request(request, { headers }));
  },
};
