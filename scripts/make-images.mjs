// Makes the icons (from src/assets/img/favicon.svg) and the share image: the whole cast on one cover, drawn by
// the site's own holograms and city. Run by hand after changing the logo or the cast:  npm run build && node scripts/make-images.mjs
// The results are committed. Uses the installed Chrome, like baseline.mjs.
import fs from "node:fs";
import { chromium } from "playwright-core";
import { serve } from "./baseline.mjs";

const IMG = "src/assets/img/";
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu"] });

/* ---------- icons ---------- */
const svg = fs.readFileSync(IMG + "favicon.svg", "utf8");
const square = svg.replace(/(<rect id="tile"[^>]*) rx="14"/, "$1").replace(/<rect id="rim"[^>]*>/, ""); // phones cut their own corners
const tiny = svg.replace(/<path id="halo"[^>]*>/, "").replace(/<rect id="rim"[^>]*>/, "").replace('stroke-width="12.5"', 'stroke-width="15"').replace("translate(11.5 4.5) scale(.41)", "translate(9.5 1.5) scale(.45)"); // 16 and 32 pixels: no glow, thicker lines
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
save(IMG + "web-app-manifest-512x512-maskable.png", await png(square.replace("translate(11.5 4.5) scale(.41)", "translate(14.2 8.2) scale(.356)"), 512)); // Android cuts this to a circle: a smaller logo stays inside
// favicon.ico: three PNG pictures in one file, with a small table in front
const sizes = [48, 32, 16], pics = [];
for (const s of sizes) pics.push(await png(s < 48 ? tiny : svg, s));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let at = head.length;
sizes.forEach((s, i) => { const o = 6 + 16 * i; head[o] = s; head[o + 1] = s; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(pics[i].length, o + 8); head.writeUInt32LE(at, o + 12); at += pics[i].length; });
save("src/favicon.ico", Buffer.concat([head, ...pics]));

/* ---------- share image, 1200x630 ---------- */
const server = await serve();
const cover = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await cover.goto(server.base + "/");
await cover.evaluate(() => HoloAd.need("joi"));
for (let i = 0; i < 300 && !(await cover.evaluate(() => ["vanta", "dolly", "armitage", "motoko", "joi"].every((n) => HOLO.has(n)) && HOLO.ready(0))); i++) await cover.waitForTimeout(100);
await cover.evaluate(async () => {
	document.getElementById("stage").style.display = "none";
	const logo = document.querySelector(".masthead .logo").outerHTML;
	document.head.insertAdjacentHTML("beforeend", `<style>
		#og{position:fixed;inset:0;overflow:hidden;font-family:var(--display);background:radial-gradient(ellipse 620px 430px at 50% 38%,rgba(190,40,190,.42),transparent),linear-gradient(rgba(7,4,14,.30),rgba(7,4,14,.10) 45%,rgba(7,4,14,.55))}
		#og canvas{position:absolute}
		#og .shade{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(9,4,20,.96) 62%,transparent)}
		#og .foot{position:absolute;left:0;right:0;bottom:0;height:330px;background:linear-gradient(transparent,rgba(7,4,14,.80) 46%,rgba(7,4,14,.96))}
		#og .name{position:absolute;left:0;right:0;bottom:74px;display:flex;justify-content:center;align-items:center;gap:26px;font:700 128px/1 var(--display);letter-spacing:.01em;filter:drop-shadow(0 0 26px rgba(255,45,149,.75)) drop-shadow(0 4px 14px #07040e)}
		#og .name .logo{width:92px;height:128px}
		#og .name b{background:linear-gradient(180deg,#fff 34%,#ff2d95 92%);-webkit-background-clip:text;background-clip:text;color:transparent}
		#og .tag{position:absolute;left:0;right:0;bottom:30px;text-align:center;font:27px var(--mono);letter-spacing:.17em;text-transform:uppercase;color:#ffb800;text-shadow:0 0 14px rgba(255,184,0,.55),0 0 4px #000}
	</style>`);
	const og = document.createElement("div"); og.id = "og"; document.body.append(og);
	const BUST = { zoom: 3.62, off: [0, -0.36, 0], fade: 0.7, pitch: 0.03, head: 1, px: 1 };
	// name, middle x, top, height, turned, strength. The ones at the back first
	for (const [name, x, y, h, yaw, k] of [["joi", 106, 44, 480, 0.40, 0.8], ["armitage", 1102, 44, 480, -0.36, 0.85], ["dolly", 336, 18, 560, 0.28, 0.95], ["motoko", 852, 18, 560, -0.22, 0.95], ["vanta", 597, -14, 660, -0.10, 0.92]]) {
		og.insertAdjacentHTML("beforeend", `<div class="shade" style="left:${x - h * 0.27}px;top:${y + h * 0.04}px;width:${h * 0.54}px;height:${h * 0.72}px"></div>`);
		const c = document.createElement("canvas"), w = h * 0.96; c.width = w * 2; c.height = h * 2; c.style.cssText = `left:${x - w / 2}px;top:${y}px;width:${w}px;height:${h}px;opacity:${k}`; og.append(c);
		HOLO.draw(name, c.getContext("2d"), 2, { ...BUST, ...DATA.holograms[name], F: 1, yaw, dens: 3, zoom: 3.62, off: [0, -0.36, 0] });
		HOLO.flush();
	}
	og.insertAdjacentHTML("beforeend", `<div class="foot"></div><div class="name">${logo}<b>CYBABES</b></div><div class="tag">Your Body Is A Subscription!™</div>`);
});
await cover.waitForTimeout(600);
const big = await cover.screenshot();
const jpg = await page.evaluate(async (d) => {
	const i = await createImageBitmap(await (await fetch("data:image/png;base64," + d)).blob());
	const c = document.createElement("canvas"); c.width = 1200; c.height = 630;
	const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, 1200, 630);
	return c.toDataURL("image/jpeg", 0.88).split(",")[1];
}, big.toString("base64"));
save(IMG + "og-image.jpg", Buffer.from(jpg, "base64"));
// contact sheet of the icons, only to look at
await page.setViewportSize({ width: 900, height: 300 });
const uri = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
await page.setContent(`<body style="margin:0;background:linear-gradient(90deg,#fff 50%,#202124 50%);display:flex;gap:18px;align-items:center;padding:20px">${[...pics].map((b, i) => `<img src="data:image/png;base64,${b.toString("base64")}" width="${sizes[i]}">`).join("")}<img src="${uri(IMG + "favicon-96x96.png")}" width="96"><img src="${uri(IMG + "web-app-manifest-192x192.png")}" width="192"><img src="${uri(IMG + "web-app-manifest-512x512-maskable.png")}" width="180" style="border-radius:50%">${[...pics].map((b, i) => `<img src="data:image/png;base64,${b.toString("base64")}" width="${sizes[i]}">`).join("")}</body>`);
fs.writeFileSync("_temp/icons.png", await page.screenshot());
await browser.close();
server.close();
