// Generates PNG/ICO favicons and the social share image from SVG. Run: npm run icons -w frontend
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const pub = join(dirname(fileURLToPath(import.meta.url)), "../public");
const svg = readFileSync(join(pub, "favicon.svg"));
const png = (size) => sharp(svg, { density: 512 }).resize(size, size).png().toBuffer();

writeFileSync(join(pub, "apple-touch-icon.png"), await png(180));
writeFileSync(join(pub, "icon-192.png"), await png(192));
writeFileSync(join(pub, "icon-512.png"), await png(512));
writeFileSync(join(pub, "favicon-32.png"), await png(32));

// .ico container holding a single 32x32 PNG (supported by all modern browsers)
const p32 = await png(32);
const head = Buffer.alloc(22);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(32, 6); head.writeUInt8(32, 7); head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
head.writeUInt32LE(p32.length, 14); head.writeUInt32LE(22, 18);
writeFileSync(join(pub, "favicon.ico"), Buffer.concat([head, p32]));

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#060A18"/>
  <g opacity=".5" stroke="#223070"><path d="M0 520h1200M0 560h1200M0 600h1200"/><path d="M200 480L40 630M400 480L320 630M600 480v150M800 480l80 150M1000 480l160 150"/></g>
  <circle cx="1020" cy="200" r="230" fill="#5B8CFF" opacity=".12"/>
  <rect x="80" y="90" width="120" height="120" rx="30" fill="#111832" stroke="#2A3668" stroke-width="2"/>
  <circle cx="125" cy="150" r="17" fill="none" stroke="#5B8CFF" stroke-width="9"/>
  <path d="M146 150h38M170 150v14M184 150v10" stroke="#5B8CFF" stroke-width="9" stroke-linecap="round" fill="none"/>
  <text x="80" y="330" fill="#EAF0FF" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="68">Know which AI agent is acting,</text>
  <text x="80" y="410" fill="#EAF0FF" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="68">and what it may do</text>
  <text x="80" y="480" fill="#9FB0DB" font-family="Arial, Helvetica, sans-serif" font-size="30">Identity and permissions for AI agents. One sign-in controls every agent.</text>
</svg>`;
writeFileSync(join(pub, "og-image.png"), await sharp(Buffer.from(og)).png().toBuffer());
console.log("Icons and og-image.png written to public/");
