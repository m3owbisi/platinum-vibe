// One-off: turns Marzipano exports' data.js into src/data/tours.json. Usage: node scripts/gen-tours.mjs <id>=<export dir> ...
import { readFileSync, writeFileSync } from "node:fs";
const out = {};
for (const arg of process.argv.slice(2)) {
  const [id, dir] = arg.split("=");
  const APP_DATA = new Function(`${readFileSync(`${dir}/data.js`, "utf8")}; return APP_DATA;`)();
  out[id] = APP_DATA.scenes.map((s) => ({
    id: s.id, name: s.name, faceSize: s.faceSize,
    levels: s.levels.map(({ tileSize, size, fallbackOnly }) => ({ tileSize, size, ...(fallbackOnly && { fallbackOnly }) })),
    view: s.initialViewParameters,
    links: s.linkHotspots.map(({ yaw, pitch, target }) => ({ yaw, pitch, target })),
  }));
}
writeFileSync("src/data/tours.json", JSON.stringify(out, null, 1) + "\n");
