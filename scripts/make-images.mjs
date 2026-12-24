// Makes the icons (from src/assets/img/favicon.svg) and the share image (from the built cover).
// Run by hand after changing the logo or the cover:  npm run build && node scripts/make-images.mjs
// The results are committed. Uses the installed Chrome, like baseline.mjs.
import fs from "node:fs";
import { chromium } from "playwright-core";
import { serve } from "./baseline.mjs";

const IMG = "src/assets/img/";
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu"] });

/* ---------- icons ---------- */
const svg = fs.readFileSync(IMG + "favicon.svg", "utf8");
const square = svg.replace(/ rx='\d+'/, ""); // phones cut their own corners
const page = await browser.newPage();
async function png(source, size, zoom = 1) {
	await page.setViewportSize({ width: size, height: size });
	const inner = Math.round(size * zoom);
	await page.setContent(`<style>*{margin:0}body{width:${size}px;height:${size}px;display:grid;place-items:center;overflow:hidden;${zoom < 1 ? "background:#07040e" : ""}}svg{display:block;width:${inner}px;height:${inner}px}</style>${source}`);
	return page.screenshot({ omitBackground: true });
}
const save = (name, data) => { fs.writeFileSync(name, data); console.log(name, Math.round(data.length / 1024 * 10) / 10 + " KB"); };
save(IMG + "favicon-96x96.png", await png(svg, 96));
save(IMG + "apple-touch-icon.png", await png(square, 180));
save(IMG + "web-app-manifest-192x192.png", await png(svg, 192));
save(IMG + "web-app-manifest-512x512.png", await png(svg, 512));
save(IMG + "web-app-manifest-512x512-maskable.png", await png(square, 512, 0.8)); // Android cuts this to a circle: keep the logo inside
// favicon.ico: three PNG pictures in one file, with a small table in front
const sizes = [48, 32, 16], pics = [];
for (const s of sizes) pics.push(await png(svg, s));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let at = head.length;
sizes.forEach((s, i) => { const o = 6 + 16 * i; head[o] = s; head[o + 1] = s; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(pics[i].length, o + 8); head.writeUInt32LE(at, o + 12); at += pics[i].length; });
save("src/favicon.ico", Buffer.concat([head, ...pics]));

/* ---------- share image, 1200x630: the top of the cover, ads included ---------- */
const server = await serve();
const cover = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.875 });
await cover.goto(server.base + "/");
await cover.addStyleTag({ content: "#toast,#ticker,#hud{display:none!important}" });
for (let i = 0; i < 200 && !(await cover.evaluate(() => HOLO_VIEWS.filter((v) => v.shown).length >= 12 && HOLO_VIEWS.some((v) => v.card && v.name === "vanta" && v.shown))); i++) await cover.waitForTimeout(100);
await cover.waitForTimeout(2300);
const big = await cover.screenshot({ clip: { x: 0, y: 0, width: 1280, height: 672 } });
const jpg = await page.evaluate(async (d) => {
	const i = await createImageBitmap(await (await fetch("data:image/png;base64," + d)).blob());
	const c = document.createElement("canvas"); c.width = 1200; c.height = 630;
	const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, 1200, 630);
	return c.toDataURL("image/jpeg", 0.86).split(",")[1];
}, big.toString("base64"));
save(IMG + "og-image.jpg", Buffer.from(jpg, "base64"));
await browser.close();
server.close();
