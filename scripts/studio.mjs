import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

// Package the 4x4 original studio sheets as individually cacheable catalogue assets.
const files = [];
for (const sheet of ["studio", "india"]) {
  for (let i = 0; i < 16; i++) {
    const image = await sharp("assets/" + sheet + ".png")
      .extract({
        left: (i % 4) * 384,
        top: Math.floor(i / 4) * 256,
        width: 384,
        height: 256,
      })
      .jpeg({ quality: 94, mozjpeg: true })
      .toBuffer();
    files.push({
      key: "/images/revora/" + sheet + "-" + i + ".jpg",
      base64: true,
      value: image.toString("base64"),
    });
  }
}
mkdirSync(".wrangler", { recursive: true });
writeFileSync(".wrangler/studio.json", JSON.stringify(files));
