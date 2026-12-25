/*
 * ============================================================
 *  BASELINE  —  scripts/baseline.mjs   (npm run baseline)
 * ============================================================
 *
 *  Does the built site still look and behave exactly like the
 *  approved prototype (docs/design/cybabes-v15.html)?
 *
 *  Opens both in Chrome, walks through every state of the
 *  magazine (the TOURS below), and compares in each one:
 *    1. position and size of every element (within half a pixel)
 *    2. its text, and every computed CSS property, ::before and
 *       ::after included
 *    3. the finished picture, pixel by pixel, holograms and city too
 *
 *  HOW CAN MOVING THINGS BE COMPARED?
 *  Nothing here is left to chance:
 *    - Math.random gets a fixed seed, so the same ads come up;
 *    - the page gets a clock of ours: it stands still until the script
 *      says "run 700 ms", so both pages are always at the same moment.
 *      (Playwright has one too, but it starts a few milliseconds off,
 *      a different number each time: one frame more or less.);
 *    - all holograms are ready before the clock starts;
 *    - CSS animations are put at their first (or last) frame.
 *
 *  USAGE
 *    npm run build && npm run baseline
 *    node scripts/baseline.mjs --fresh        measure v15 again (it is
 *                                             saved after the first run)
 *    node scripts/baseline.mjs --only=cards   one tour
 *    node scripts/baseline.mjs --self         v15 against v15: how much
 *                                             noise is there in the test?
 *
 *  Output: _temp/baseline/ (ignored by git): a screenshot of every
 *  state from both, and diff-*.png where they differ.
 *  Exit code 1 if anything differs.
 *
 *  Needs Chrome (playwright-core drives the installed one, nothing
 *  is downloaded) and a network connection for Google Fonts.
 * ============================================================
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "_temp", "baseline");
const V15 = path.join(ROOT, "docs", "design", "cybabes-v15.html");
const args = process.argv.slice(2);
const only = (args.find((a) => a.startsWith("--only=")) || "").slice(7);
const self = args.includes("--self");
/* v15 against itself differs in up to 11 of a million pixels: the graphics card rounds a point now and then */
const NOISE = 50;

/* Differences made on purpose. v15's names on the left. */
const RENAMED = { "ad-top": "hype-top" };
/* What Daniel has changed since v15 was approved. It is done to v15 before the comparison, so the two should still
   agree. New things that v15 doesn't have are left out of the measurement instead (NEW). */
/* Small things in the look: what v15 says, and what Daniel wants instead (24 and 25 Dec 2026). In order: the
   version after OCU-L, the font and size of
   Serif Enterprises, a level ticker, Dolly's network name, room for four lines on 403, the font's address, no shrinking
   title on 403, no "I'll squint" on phones, the crossbar of the logo hologram. */
const CHANGED = [
	[".copy,.t-p,#err p,.teasers li{text-wrap:pretty}", ".copy,.t-p,#err p,.teasers li{text-wrap:balance}"],
	["#batt-unit{display:inline-block;width:46px}", "#batt-unit{display:inline-block;width:92px;white-space:nowrap}"],
	["<span id=\"batt-unit\">OCU-L</span>", `<span id="batt-unit">OCU-L ${JSON.parse(fs.readFileSync(path.join(ROOT, "src", "_data", "site.json"), "utf8")).version.slice(1)}</span>`],
	[
		"font-family:Didot,\"Bodoni MT\",\"Playfair Display\",Georgia,serif;font-size:18px",
		"font-family:\"Bodoni Moda\",Georgia,serif;font-size:18px"
	],
	[
		".ad.ad-serif .ad-h1{font-size:17px;color:#ffe2a0}",
		".ad.ad-serif .ad-h1{font-size:19px;color:#ffe2a0}"
	],
	[
		".ad.tall.ad-serif .ad-h1{font-size:18px}",
		".ad.tall.ad-serif .ad-h1{font-size:20px}"
	],
	[
		"#tk-track{animation:none}",
		"#tk-track{animation:none;align-items:baseline}"
	],
	[
		"#hud[data-host=dolly] #net{font:inherit;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#0b1420;background:#b9cbe0;padding:2px 7px 1px;border-radius:2px;text-shadow:none;box-shadow:inset 3px 0 0 #2f62b8}",
		"#hud[data-host=dolly] .warn{color:#fff;text-shadow:0 0 8px rgba(255,179,71,.9)}"
	],
	[
		"#err h2{height:80px;min-height:0;display:grid;align-content:end;margin:14px 0 20px}",
		"#err h2{height:80px;min-height:0;display:grid;align-content:end;margin:14px 0 20px}\n/* 403: room for four lines, so no answer changes the size of the type or moves what is below */\n#e403 .txt{top:78px}#e403 h2{height:158px;align-content:start}"
	],
	[
		"family=Share+Tech+Mono&display=swap",
		"family=Share+Tech+Mono&family=Bodoni+Moda:opsz,wght@6..96,700&display=swap"
	],
	[
		"FIT(noH,37,24);",
		""
	],
	[
		"</style>",
		"@media (pointer:coarse){#sm-go{display:none}}</style>"
	],
	[
		"cap(x,y,z,-.42,-.66,0,.42,-.66,0,r,r)",
		"cap(x,y,z,-.42,-.55,0,.42,-.55,0,r,r)"
	]
];
const NEW = "#joi"; // 24 Dec 2026: the legal popup
const SINCE_V15 = () => {
	// 24 Dec 2026: Trish became Joi Yutani, and "legal" opens the legal popup
	const fact = [...document.querySelectorAll(".facts div")].find((d) => d.lastChild.textContent === "Trish, a licensed hologram");
	fact.firstChild.innerHTML = 'Advice, <a href="#legal">legal</a>, HR';
	fact.lastChild.textContent = "Joi Yutani, a licensed hologram";
};

/* ---------- a tiny web server: the site at /, v15 at /__v15 ---------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
export function serve() {
	const server = http.createServer((req, res) => {
		const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
		let file = url === "/__v15" ? V15 : path.join(ROOT, "_site", url.endsWith("/") ? url + "index.html" : url);
		let status = 200;
		if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
			status = 404; // like .htaccess: ErrorDocument 404 /404.html
			file = path.join(ROOT, "_site", "404.html");
		}
		res.writeHead(status, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
		res.end(file === V15 ? CHANGED.reduce((text, [from, to]) => text.replace(from, () => to), fs.readFileSync(file, "utf8")) : fs.readFileSync(file));
	});
	return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

/* ---------- code that runs inside the page ---------- */
const prepare = () => {
	window.NO_BOOT = true; // v15 has no boot (24 Dec 2026)
	let s = 412;
	Math.random = () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	/* The clock. Timers and frames wait in a list until __run(ms) goes through them in order. */
	let now = 1000, id = 1;
	const jobs = new Map(), START = Date.UTC(2077, 6, 1, 10), RealDate = Date;
	const add = (f, at, every) => { jobs.set(id, { f, at, every, id }); return id++; };
	window.setTimeout = (f, ms = 0, ...a) => add(() => f(...a), now + Math.max(1, ms));
	window.setInterval = (f, ms = 0, ...a) => add(() => f(...a), now + Math.max(1, ms), Math.max(1, ms));
	window.requestAnimationFrame = (f) => add(() => f(now), (Math.floor(now / 16) + 1) * 16);
	window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = (n) => { jobs.delete(n); };
	performance.now = () => now;
	window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(START + now); } static now() { return START + now; } };
	window.__run = (ms) => {
		const end = now + ms;
		for (;;) {
			let next = null;
			for (const j of jobs.values()) if (j.at <= end && (!next || j.at < next.at || (j.at === next.at && j.id < next.id))) next = j;
			if (!next) break;
			now = next.at;
			if (next.every) next.at += next.every; else jobs.delete(next.id);
			next.f();
		}
		now = end;
	};
	/* Jump: every timer that is due goes off once, and no frames are drawn on the way */
	window.__jump = (ms) => { now += ms; for (const j of jobs.values()) if (j.at < now) j.at = now; };

	// The audio clock is a real clock, and sounds draw random numbers.
	try { localStorage.setItem("cybabes-audio", "off"); } catch (e) { /* fine */ }
};
const allReady = () => window.HOLO_VIEWS && [0, 2, 5, 1, 11, 7, 3, 4, 8, 9, 10, 12].every((k) => HOLO.ready(k)) &&
	(window.SMALL ? ["vanta"] : ["acs", "pyramid", "arm", "heart", "drop", "ghost", "shells", "brain", "mask", "logo", "knee", "kseries", "stem", "case", "eye", "lens", "mind", "dahl", "loader", "vanta", "armitage", "dolly", "motoko"]).every((n) => HOLO.has(n));
const freeze = () => {
	// The ticker measures its first item before or after the web font arrives, whichever comes first, and
	// is then 2 px further along or not. Put the belt at a fixed spot; the next frame moves it back.
	document.getElementById("tk-track").style.transform = "translate3d(-100px,0,0)";
	getComputedStyle(document.getElementById("tk-track")).transform; // apply it now, so the loop below ends its transition too
	for (const a of document.getAnimations()) {
		try {
			if (a.effect.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = 0; } else a.finish();
		} catch (e) { /* an animation without an end */ }
	}
};
const measure = ([renamed, fresh]) => {
	const where = (e) => {
		let p = "";
		for (; e && e !== document.body; e = e.parentElement) p = "/" + (e.id ? "#" + (Object.entries(renamed).find(([, n]) => n === e.id) || [e.id])[0] : e.tagName.toLowerCase() + ":" + [...e.parentElement.children].filter((x) => !x.matches(fresh)).indexOf(e)) + p;
		return p;
	};
	const styles = (e, pseudo) => {
		const c = getComputedStyle(e, pseudo);
		if (pseudo && (c.content === "none" || c.content === "normal")) return null;
		const o = {};
		for (const p of c) o[p] = c.getPropertyValue(p);
		return o;
	};
	// Only what differs from a plain <div> is kept, or the file gets huge.
	const plain = document.createElement("div");
	document.body.append(plain);
	const base = styles(plain);
	plain.remove();
	const trim = (o) => o && Object.fromEntries(Object.entries(o).filter(([k, v]) => base[k] !== v));
	const out = {};
	for (const e of document.querySelectorAll("#city,#stage,#stage *,#small,#small *")) {
		if (e.closest(fresh)) continue;
		const r = e.getBoundingClientRect();
		out[where(e)] = {
			box: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 100) / 100),
			text: e.children.length ? "" : e.textContent.trim().slice(0, 80),
			css: trim(styles(e)), before: trim(styles(e, "::before")), after: trim(styles(e, "::after")),
		};
	}
	return out;
};

/* ---------- the tours ---------- */
const DESK = { viewport: { width: 1280, height: 800 } };
const TOURS = {
	cards: { ctx: DESK, async go({ key, snap, run, page }) {
		await run(2500);
		for (const [name, n] of [["cover", 3], ["featured", 5], ["upgrades", 5]]) {
			for (let i = 1; i <= n; i++) { await snap(`${name}-${i}`); await key("ArrowDown"); }
			await key("ArrowRight");
		}
		await key("m", 1200); await snap("quick-dial"); await key("Escape");
		await key("4", 1500); await snap("404"); await key("3", 1500); await snap("403"); await key("Escape");
		await page.evaluate(() => document.getElementById("tab").click()); await run(4000); await snap("tab-open");
	} },
	ads: { ctx: DESK, async go({ snap, run, page, key }) {
		await run(8600); await snap("visionplus");
		await page.evaluate(() => document.getElementById("toast-btn").click()); await run(600);
		await run(1500); await snap("buffering");
		await page.mouse.move(640, 60); await run(900); await snap("ad-hover");
		await page.mouse.down(); await page.mouse.up(); await run(700); await snap("ad-answers"); await run(3000);
		await page.mouse.move(500, 20); await page.evaluate(() => document.querySelector("#rail-left [aria-label^='Close ad']").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 640, clientY: 300 })));
		await run(2600); await snap("popups");
		await page.evaluate(() => { for (let i = 0; i < 60; i++) document.querySelector(".popup .px")?.click(); }); await run(300);
		await page.mouse.move(640, 790); await run(300);
		await page.evaluate(() => __jump(206000)); await run(900); await snap("visionplus-grey");
		await page.evaluate(() => document.getElementById("vp-up").click()); await run(1600); await snap("visionplus-paid");
		await key("Escape");
	} },
	hover: { ctx: DESK, async go({ key, snap, run, page }) {
		const over = async (sel, name) => { const b = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); await page.mouse.move(...b); await run(700); await snap(name); };
		await run(1500); await over("#tab", "hover-tab"); await over(".sdot:nth-child(2)", "hover-dot"); await over("#audio", "hover-audio");
		await key("ArrowDown"); await over(".facts a", "hover-link"); await key("ArrowUp");
		await key("ArrowRight"); await run(2500); await over(".sec.active .cardf.active .sr:nth-child(4)", "hover-spec");
		await key("m", 1200); await over(".qd-node:nth-of-type(6)", "hover-node"); await over("#qd-close", "hover-close"); await page.evaluate(() => document.querySelector(".qd-node:not(.here)").click()); await run(500); await snap("thought-refused"); await key("Escape");
		await key("3", 900); await over("#err-open", "hover-err"); await page.evaluate(() => document.getElementById("err-open").click()); await run(400); await snap("403-answers"); await key("Escape");
		await page.evaluate(() => document.getElementById("tab").click()); await run(4000); await over(".b-no", "hover-dispute"); await key("f"); await run(1800); await snap("frame-rate");
		await page.evaluate(() => document.getElementById("audio").focus()); await page.keyboard.press("Tab"); await run(200); await snap("keyboard-focus");
	} },
	stories: { ctx: DESK, async go({ key, snap, run }) {
		await run(800); await key("ArrowRight"); await key("ArrowRight"); await run(11500); await snap("knees-second");
		await key("ArrowDown"); await key("ArrowDown"); await run(8000); await snap("stem-typing"); await run(16000); await snap("stem-done");
	} },
	small: { ctx: { viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, async go({ snap, run }) { await run(2500); await snap("small-phone"); } },
	smallwide: { ctx: DESK, hash: "#small", async go({ snap, run }) { await run(2500); await snap("small-desktop"); } },
	calm: { ctx: { ...DESK, reducedMotion: "reduce" }, async go({ key, snap, run, page }) {
		await run(1500); await snap("calm-cover"); await key("ArrowRight"); await snap("calm-vanta"); await key("ArrowRight"); await key("ArrowDown"); await key("ArrowDown"); await snap("calm-stem");
		await page.evaluate(() => document.getElementById("tab").click()); await run(300); await snap("calm-tab");
	} },
};

/* ---------- one tour on one page ---------- */
async function tour(browser, url, name, label) {
	const t = TOURS[name];
	const ctx = await browser.newContext(t.ctx);
	const page = await ctx.newPage();
	page.setDefaultTimeout(15000);
	const errors = [], shots = {}, data = {};
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
	await page.addInitScript(prepare);
	await page.goto(url + (t.hash || ""));
	if (url.endsWith("/__v15")) await page.evaluate(SINCE_V15);
	await page.evaluate(() => document.fonts.ready);
	// Asked from here, because the page's own timers stand still
	for (let i = 0; !(await page.evaluate(allReady)); i++) {
		if (i > 400) throw new Error(`${label}, ${name}: the holograms did not get ready in 40 s`);
		await new Promise((r) => setTimeout(r, 100));
	}
	// Only the last frames before a picture need to be drawn. Skipping the rest halves the time.
	await page.evaluate((freeze) => {
		const draw = HOLO.draw, frame = window.CITY && CITY.frame;
		if (window.CITY) CITY.hold = true; // and its city stands still when you turn (24 Dec 2026)
		window.__freeze = eval("(" + freeze + ")");
		window.__draw = (on) => { HOLO.draw = on ? draw : () => true; if (frame) CITY.frame = on ? frame : () => {}; };
	}, freeze.toString());
	const LAST = 112; // 7 frames of 16 ms: the ads draw every second one, and so does the city
	const run = (ms) => page.evaluate(([ms, last]) => {
		__draw(false);
		if (ms > last) __run(ms - last);
		__freeze(); // CSS transitions run on real time: end them, or a canvas is measured halfway
		__draw(true);
		__run(Math.min(ms, last));
	}, [ms, LAST]);
	const key = async (k, ms = 700) => { await page.keyboard.press(k); await run(ms); };
	const snap = async (state) => {
		await page.evaluate(freeze);
		data[state] = await page.evaluate(measure, [RENAMED, NEW]);
		shots[state] = await page.screenshot({ path: path.join(OUT, `${state}-${label}.png`) });
	};
	try {
		await t.go({ page, run, key, snap });
	} catch (e) {
		errors.push(`tour "${name}" stopped: ${e.message.split("\n")[0]}`);
	}
	await ctx.close();
	return { data, shots, errors };
}

/* ---------- compare ---------- */
function differences(a, b) {
	const out = [];
	for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
		const x = a[k], y = b[k];
		if (!x || !y) { out.push(`${k}  ${x ? "is gone" : "is new"}`); continue; }
		if (x.box.some((v, i) => Math.abs(v - y.box[i]) > 0.5)) out.push(`${k}  box ${x.box} -> ${y.box}`);
		if (x.text !== y.text) out.push(`${k}  text "${x.text}" -> "${y.text}"`);
		for (const part of ["css", "before", "after"]) {
			const p = x[part] || {}, q = y[part] || {};
			for (const prop of new Set([...Object.keys(p), ...Object.keys(q)])) if (p[prop] !== q[prop]) out.push(`${k}${part === "css" ? "" : "::" + part}  ${prop}: ${p[prop] ?? "(plain)"} -> ${q[prop] ?? "(plain)"}`);
		}
	}
	return out;
}
/* Chrome itself decodes and compares the two pictures */
async function pixels(page, a, b, file) {
	fs.rmSync(file, { force: true });
	if (a.equals(b)) return 0;
	const r = await page.evaluate(async ([a, b]) => {
		const get = async (d) => { const i = await createImageBitmap(await (await fetch("data:image/png;base64," + d)).blob()); const c = new OffscreenCanvas(i.width, i.height), x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height); };
		const [p, q] = await Promise.all([get(a), get(b)]);
		if (p.width !== q.width || p.height !== q.height) return { n: -1 };
		let n = 0;
		for (let i = 0; i < p.data.length; i += 4) {
			const d = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2]));
			const hit = d > 8; if (hit) n++;
			for (let c = 0; c < 3; c++) p.data[i + c] = hit ? (c ? 0 : 255) : p.data[i + c] >> 2;
		}
		const c = new OffscreenCanvas(p.width, p.height); c.getContext("2d").putImageData(p, 0, 0);
		const buf = new Uint8Array(await (await c.convertToBlob()).arrayBuffer()); let s = ""; for (const x of buf) s += String.fromCharCode(x);
		return { n, png: n ? btoa(s) : "" };
	}, [a.toString("base64"), b.toString("base64")]);
	if (r.png) fs.writeFileSync(file, Buffer.from(r.png, "base64"));
	return r.n;
}

/* ---------- go ---------- */
if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const started = Date.now();
	fs.mkdirSync(OUT, { recursive: true });
	for (const f of fs.readdirSync(OUT)) if (f.startsWith("diff-")) fs.rmSync(path.join(OUT, f));
	const server = await serve();
	const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu"] });
	const names = Object.keys(TOURS).filter((n) => !only || only.split(",").includes(n));
	// v15 never changes, so it is measured once per Chrome version and version of this script
	const stamp = crypto.createHash("md5").update(fs.readFileSync(V15)).update(fs.readFileSync(fileURLToPath(import.meta.url))).update(browser.version()).digest("hex").slice(0, 10);
	const saved = (n) => path.join(OUT, `v15-${n}-${stamp}.json`);
	for (const f of fs.readdirSync(OUT)) if (/^v15-.*\.json$/.test(f) && !f.includes(stamp)) fs.rmSync(path.join(OUT, f)); // measured by an older version
	const old = async (n) => {
		if (!args.includes("--fresh") && fs.existsSync(saved(n))) {
			const s = JSON.parse(fs.readFileSync(saved(n), "utf8"));
			if (Object.keys(s.data).every((k) => fs.existsSync(path.join(OUT, `${k}-v15.png`)))) return { ...s, shots: Object.fromEntries(Object.keys(s.data).map((k) => [k, fs.readFileSync(path.join(OUT, `${k}-v15.png`))])) };
		}
		const r = await tour(browser, server.base + "/__v15", n, "v15");
		if (!r.errors.length) fs.writeFileSync(saved(n), JSON.stringify({ data: r.data, errors: r.errors }));
		return r;
	};
	let bad = 0, states = 0, elements = 0;
	const told = new Set();
	const helper = await browser.newPage();
	// Four pages at a time: more would only fight over the processor
	const queue = names.flatMap((n) => [["v15", n], ["site", n]]), results = {};
	await Promise.all([0, 1, 2, 3].map(async () => {
		for (let job; (job = queue.shift()); ) {
			const [who, n] = job;
			(results[n] ??= {})[who] = who === "v15" ? await old(n) : await tour(browser, server.base + (self ? "/__v15" : "/"), n, "site");
		}
	}));
	for (const n of names) {
		const { v15: a, site: b } = results[n];
		for (const [who, r] of [["v15", a], ["site", b]]) for (const e of r.errors) { bad++; console.log(`  ERROR in ${who}, ${n}: ${e}`); }
		for (const state of Object.keys(a.data)) {
			states++;
			if (!b.data[state]) { bad++; console.log(`${state.padEnd(18)} not reached on the site`); continue; }
			elements += Object.keys(a.data[state]).length;
			const d = differences(a.data[state], b.data[state]);
			const px = await pixels(helper, a.shots[state], b.shots[state], path.join(OUT, `diff-${state}.png`));
			if (d.length || px < 0 || px > NOISE) {
				bad += d.length || 1;
				console.log(`${state.padEnd(18)} ${d.length} differences, ${px} pixels`);
				for (const line of d) {
					// The same difference in many states is reported once
					if (told.has(line)) continue;
					told.add(line);
					if (told.size <= 40) console.log("    " + line.slice(0, 230));
				}
			}
		}
	}
	if (told.size > 40) console.log(`    … and ${told.size - 40} other differences`);
	await browser.close();
	server.close();
	console.log(`${bad ? "BASELINE DIFFERS" : "baseline agrees"}: ${states} states, ${elements} elements, ${bad} differences, ${((Date.now() - started) / 1000).toFixed(0)} s`);
	process.exitCode = bad ? 1 : 0;
}
