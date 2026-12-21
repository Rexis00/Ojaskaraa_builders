/**
 * Records the pixel size and a content fingerprint of every photo in
 * public/uploads, so pages can give each photo a frame of the right shape
 * before it loads, and skip photos that were uploaded twice.
 * Runs before every build; a photo it doesn't know simply gets a 4:3 frame.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve("public");
const out = path.resolve("backend/lib/photoSizes.json");

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("photo-sizes: sharp is not installed, keeping the existing list");
  process.exit(0);
}

const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
      )
    : [];

const files = walk(path.join(root, "uploads")).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort();
const entries = await Promise.all(
  files.map(async (file) => {
    const url = "/" + path.relative(root, file).split(path.sep).join("/");
    try {
      const data = readFileSync(file);
      const { width, height, orientation } = await sharp(data).metadata();
      const [w, h] = (orientation ?? 1) >= 5 ? [height, width] : [width, height];
      return [url, [w, h, createHash("sha1").update(data).digest("hex").slice(0, 10)]];
    } catch {
      return null;
    }
  }),
);

const lines = entries.filter(Boolean).map(([url, v]) => `  ${JSON.stringify(url)}: ${JSON.stringify(v)}`);
writeFileSync(out, `{\n${lines.join(",\n")}\n}\n`);
console.log(`photo-sizes: ${lines.length} photos`);
