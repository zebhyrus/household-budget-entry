import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";
const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const indexPath = join(here, "app", "index.html");
if (!existsSync(indexPath)) {
  throw new Error("main.ts: app/index.html is missing, nothing to hand in");
}
const shotDir = join(here, "screenshots");
const shots = existsSync(shotDir)
  ? readdirSync(shotDir).filter((name) => !name.startsWith("."))
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error("main.ts: screenshots/ must hold 3 or 4 images, found " + shots.length);
}
for (const name of shots) {
  const size = statSync(join(shotDir, name)).size;
  if (size > 262144) {
    throw new Error("main.ts: screenshot " + name + " is " + size + " bytes, over the 256 KiB cap");
  }
}
function walkFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stats = statSync(path);
    if (stats.isDirectory()) out.push(...walkFiles(path));
    else if (stats.isFile()) out.push(path);
  }
  return out;
}
const appFiles = walkFiles(join(here, "app"));
const appBytes = appFiles.reduce((sum, path) => sum + statSync(path).size, 0);
if (appFiles.length > 993 || appBytes > 16777216) {
  throw new Error("main.ts: app/ is " + appFiles.length + " files and " + appBytes + " bytes, over the gate caps");
}
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(shotDir, join(out, "screenshots"), { recursive: true });
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
});
writeFileSync(join(out, "dossier.json"), dossier);
if (dossier.length > 1572864) {
  throw new Error("main.ts: dossier.json is " + dossier.length + " bytes, over the 1.5 MiB cap");
}
console.log("Dompet Rumah handed in: " + shots.length + " screenshots (" + shots.map((name) => name + " " + statSync(join(shotDir, name)).size + " B").join(", ") + "), app " + appFiles.length + " files and " + appBytes + " bytes, dossier " + dossier.length + " bytes, to " + out);
