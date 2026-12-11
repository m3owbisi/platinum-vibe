import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, posix, relative, resolve } from "node:path";
import { deflateRawSync } from "node:zlib";

const ROOT = process.cwd();
const OUT_DIR = resolve(ROOT, "out");
const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
const ZIP_PATH = resolve(ROOT, `${pkg.name}-${pkg.version}-static-portable.zip`);

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

// 1. Inject per-page <base> and normalize auto-generated root-anchored links in HTML.
if (!existsSync(OUT_DIR)) throw new Error("Missing out/ directory. Run next build first.");

for (const file of walk(OUT_DIR)) {
  if (extname(file) !== ".html") continue;
  const relDir = relative(OUT_DIR, dirname(file)).split(/[\\/]/).filter(Boolean);
  const baseHref = relDir.length === 0 ? "./" : "../".repeat(relDir.length);

  let html = readFileSync(file, "utf8");
  html = html.replace(/<base\s+href="[^"]*"\s*\/?>/i, "");
  if (!/<head>/i.test(html)) throw new Error(`Missing <head> in ${file}`);
  html = html.replace(/<head>/i, `<head><base href="${baseHref}"/>`);
  html = html.replace(/href="\/manifest\.webmanifest"/g, 'href="manifest.webmanifest"');
  html = html.replace(/<link rel="preconnect" href="\/"([^>]*)\/>/g, '<link rel="preconnect" href="./"$1/>');

  // Guard: fail the build if any HTML still contains root-anchored asset/route references.
  const leaked = [...html.matchAll(/\b(?:href|src)="\/(?!\/)[^"]*"/g)].map((m) => m[0]);
  if (leaked.length > 0) {
    throw new Error(`Root-anchored URL(s) found in ${relative(OUT_DIR, file)}: ${leaked.join(", ")}`);
  }
  writeFileSync(file, html, "utf8");
}

// 2. Build a portable ZIP (forward-slash entries, contents of out/ at archive root).
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const files = walk(OUT_DIR).sort();
const localParts = [];
const centralParts = [];
let offset = 0;

for (const file of files) {
  const rel = posix.normalize(relative(OUT_DIR, file).split(/[\\/]/).join("/"));
  const nameBuf = Buffer.from(rel, "utf8");
  const raw = readFileSync(file);
  const compressed = deflateRawSync(raw, { level: 9 });
  const useDeflate = compressed.length < raw.length;
  const payload = useDeflate ? compressed : raw;
  const method = useDeflate ? 8 : 0;
  const crc = crc32(raw);

  const lfh = Buffer.alloc(30);
  lfh.writeUInt32LE(0x04034b50, 0);
  lfh.writeUInt16LE(20, 4);
  lfh.writeUInt16LE(0x0800, 6); // UTF-8 filename
  lfh.writeUInt16LE(method, 8);
  lfh.writeUInt16LE(0, 10);
  lfh.writeUInt16LE(0x5421, 12);
  lfh.writeUInt32LE(crc, 14);
  lfh.writeUInt32LE(payload.length, 18);
  lfh.writeUInt32LE(raw.length, 22);
  lfh.writeUInt16LE(nameBuf.length, 26);
  lfh.writeUInt16LE(0, 28);

  localParts.push(lfh, nameBuf, payload);

  const cdh = Buffer.alloc(46);
  cdh.writeUInt32LE(0x02014b50, 0);
  cdh.writeUInt16LE(20, 4);
  cdh.writeUInt16LE(20, 6);
  cdh.writeUInt16LE(0x0800, 8);
  cdh.writeUInt16LE(method, 10);
  cdh.writeUInt16LE(0, 12);
  cdh.writeUInt16LE(0x5421, 14);
  cdh.writeUInt32LE(crc, 16);
  cdh.writeUInt32LE(payload.length, 20);
  cdh.writeUInt32LE(raw.length, 24);
  cdh.writeUInt16LE(nameBuf.length, 28);
  cdh.writeUInt16LE(0, 30);
  cdh.writeUInt16LE(0, 32);
  cdh.writeUInt16LE(0, 34);
  cdh.writeUInt16LE(0, 36);
  cdh.writeUInt32LE(0, 38);
  cdh.writeUInt32LE(offset, 42);

  centralParts.push(cdh, nameBuf);
  offset += lfh.length + nameBuf.length + payload.length;
}

const centralBuf = Buffer.concat(centralParts);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(0, 4);
eocd.writeUInt16LE(0, 6);
eocd.writeUInt16LE(files.length, 8);
eocd.writeUInt16LE(files.length, 10);
eocd.writeUInt32LE(centralBuf.length, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);

writeFileSync(ZIP_PATH, Buffer.concat([...localParts, centralBuf, eocd]));
console.log(`Prepared ${files.length} portable files in out/ and wrote ${relative(ROOT, ZIP_PATH)}`);
