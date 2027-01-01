import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

mkdirSync(".wrangler", { recursive: true });
const keys = readdirSync("public", { recursive: true }).filter((key) =>
  key.endsWith(".jpg"),
);
writeFileSync(
  ".wrangler/media.json",
  JSON.stringify(
    keys.map((key) => ({
      key: "/" + key.replaceAll("\\", "/"),
      value: readFileSync(join("public", key)).toString("base64"),
      base64: true,
    })),
  ),
);
