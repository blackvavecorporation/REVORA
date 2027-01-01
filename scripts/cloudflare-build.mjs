import { execFileSync } from "node:child_process";
import { readdirSync, unlinkSync, writeFileSync } from "node:fs";

Object.assign(process.env, {
  NODE_ENV: "production",
  CF_EXPORT: "1",
  NEXT_PUBLIC_SITE_URL: "https://revora-web.blackvavecorporation.workers.dev",
  NEXT_PUBLIC_LIVE_ENQUIRIES: "true",
  NEXT_PUBLIC_PHOTOS_ENABLED: "true",
});
execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { stdio: "inherit" });
// Public JPEG files are served from KV, never bundled in the static deployment.
for (const key of readdirSync("out", {recursive:true})) {
  if (key.endsWith(".jpg")) unlinkSync("out/"+key);
}
const { default: config } = await import("../next.config.ts");
const [globalRule] = await config.headers();
writeFileSync("out/_headers", "/*\n" + globalRule.headers.map(({ key, value }) => "  " + key + ": " + value).join("\n") + "\n");
