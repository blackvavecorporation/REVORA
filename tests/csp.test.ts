import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const configPath = path.resolve(__dirname, "..", "..", "next.config.ts");

test("CSP config keeps unsafe-eval conditional on development", () => {
  const source = fs.readFileSync(configPath, "utf8");
  assert.match(source, /unsafe-eval/);
  assert.match(source, /process\.env\.NODE_ENV === "production"/);
});

test("CSP config retains core security directives", () => {
  const source = fs.readFileSync(configPath, "utf8");
  for (const directive of [
    "default-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ]) {
    assert.ok(source.includes(directive), `missing directive: ${directive}`);
  }
});