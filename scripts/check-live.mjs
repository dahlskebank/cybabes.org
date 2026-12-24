/*
 * ============================================================
 *  LIVE CHECK  —  scripts/check-live.mjs   (npm run check:live)
 * ============================================================
 *
 *  baseline.mjs compares frozen pictures. This script uses the
 *  built site like a reader does, on a real clock: does everything
 *  start, is it remembered, and does it survive a difficult browser?
 *
 *  Each check gets its own browser window (no shared storage), and
 *  they run side by side. Exit code 1 if one fails.
 *
 *    node scripts/check-live.mjs blocker      only checks with that word
 * ============================================================
 */

import { chromium } from "playwright-core";
import { serve } from "./baseline.mjs";

const wanted = process.argv[2] || "";
const DESK = { viewport: { width: 1280, height: 800 } };
const ALL = ["acs", "pyramid", "arm", "heart", "drop", "ghost", "shells", "brain", "mask", "logo", "knee", "kseries", "stem", "case", "eye", "lens", "mind", "dahl", "loader", "vanta", "armitage", "dolly", "motoko"];

/* What EasyList really hides by name, as it was when the ads were called .ad-… (2026-12-24) */
const EASYLIST = "#ad-top,.ad-body,.ad-content,.ad-cta,.ad-inner,.ad-marquee,.ad-rail,.ad-static,.ad-tag,.adcard";

const server = await serve();
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu"] });
const lines = [];
let failed = 0;

const open = async (address = "/", { ctx = DESK, before, html } = {}) => {
	const context = ctx.newPage ? ctx : await browser.newContext(ctx);
	const page = await context.newPage();
	page.setDefaultTimeout(8000);
	page.errors = [];
	page.on("pageerror", (e) => page.errors.push(e.message));
	if (before) await page.addInitScript(before);
	if (html) await page.route((u) => u.pathname === "/", async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: html(await x.text()) }); });
	page.answer = await page.goto(server.base + address, { timeout: 40000 }); // long: without a worker, the page itself does the sculpting
	return page;
};
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const card = (page) => page.evaluate(() => { const c = document.querySelector(".sec.active .cardf.active"); return c && c.getBoundingClientRect().width ? c.querySelector("h1,h2,.big1").textContent.trim() : ""; });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CHECKS = {
	async "sound: waits for the first key, then ON, ANC, OFF, and OFF is remembered"(is) {
		const p = await open();
		is(await text(p, "#audio"), "AUDIO: STANDBY");
		await p.keyboard.press("ArrowDown"); await sleep(300); is(await text(p, "#audio"), "AUDIO: ON");
		for (const want of ["AUDIO: ANC", "AUDIO: OFF"]) { await p.evaluate(() => document.getElementById("audio").click()); await sleep(80); is(await text(p, "#audio"), want); }
		const q = await open("/", { ctx: p.context() });
		is(await text(q, "#audio"), "AUDIO: OFF");
	},
	async "tab: comes back on the next visit, plus 19.6%"(is) {
		const p = await open(); await sleep(300);
		await p.goto("about:blank");
		const q = await open("/", { ctx: p.context() });
		// cover 4.99 + 20% tip = 5.99. Next time: 5.99 × 1.196 = 7.16, plus a new cover charge of 5.99
		is(await text(q, "#tab"), "TAB ¤13.15");
	},
	async "tab: at the limit The Union collects, and takes something else next time"(is) {
		const c = await browser.newContext(DESK);
		for (const thing of ["a kidney", "your liver"]) {
			const p = await open("/", { ctx: c }); await p.evaluate(() => { BILL.add("fees", 2e6); BILL.add("dollar"); document.getElementById("tab").click(); }); await sleep(2600);
			is(await text(p, "#tab"), "TAB ¤999,999.99"); is(await text(p, ".b-sum"), "Everything");
			await p.goto("about:blank"); await p.close();
			const q = await open("/", { ctx: c }); await sleep(200); await q.evaluate(() => document.getElementById("tab").click()); await sleep(200);
			is(await text(q, "#tab"), "TAB ¤5.99"); is(await q.evaluate((t) => document.getElementById("bill").textContent.includes("We took " + t), thing), true); is(q.errors.join(), "");
			await q.goto("about:blank"); await q.close();
		}
	},
	async "blocked storage: the magazine still works"(is) {
		const p = await open("/", { before: () => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } }) });
		await sleep(400); is(await card(p), "CYBABES"); is(p.errors.join(), "");
	},
	async "ad blocker: EasyList's rules hide nothing"(is) {
		const p = await open("/", { html: (h) => h.replace("</head>", `<style>${EASYLIST}{display:none!important}</style></head>`) });
		await sleep(600); is(await card(p), "CYBABES"); is(p.errors.join(), "");
		is(await p.evaluate(() => [...document.querySelectorAll(".hype-h1:not(.hype-re)")].filter((e) => e.getBoundingClientRect().width).length), 11);
	},
	async "ad blocker: the magazine works even if every ad is hidden"(is) {
		const p = await open("/", { html: (h) => h.replace("</head>", "<style>#hype-top,.hype-rail{display:none!important}</style></head>") });
		await sleep(600); is(await card(p), "CYBABES"); await p.keyboard.press("ArrowRight"); await sleep(700); is(await card(p), "Vanta Jensen"); is(p.errors.join(), "");
	},
	async "ad blocker: no name on the page looks like an ad"(is) {
		const p = await open(); await sleep(600);
		is((await p.evaluate(() => { const s = new Set(); for (const e of document.querySelectorAll("*")) for (const n of [e.id, ...e.classList, ...[...e.attributes].map((a) => a.name)]) if (/(^|[-_])(ads?|adcard|banner|advert\w*)([-_]|$)/i.test(n)) s.add(n); return [...s]; })).join(), "");
	},
	async "errors: made-up addresses answer 404 and show the presenter"(is) {
		for (const [address, id, status] of [["/made/up/address", "e404", 404], ["/404.html", "e404", 200], ["/403.html", "e403", 200], ["/#404", "e404", 200], ["/#403", "e403", 200]]) {
			const p = await open(address); await sleep(300);
			is(`${address} ${p.answer.status()} ${await p.evaluate((i) => document.getElementById(i).classList.contains("on"), id)}`, `${address} ${status} true`);
			is(p.errors.join(), ""); await p.close();
		}
	},
	async "errors: on a real error page, the button and the keys lead home"(is) {
		for (const [address, leave] of [["/made/up", (p) => p.click("#err-home")], ["/403.html", (p) => p.click("#err-safe")], ["/made/up", (p) => p.keyboard.press("ArrowRight")]]) {
			const p = await open(address); await sleep(500); await leave(p); await p.waitForURL(server.base + "/"); await sleep(300); is(await card(p), "CYBABES"); await p.close();
		}
		const p = await open(); await sleep(300); await p.keyboard.press("4"); await sleep(300); await p.click("#err-home"); await sleep(300); is(await card(p), "CYBABES");
	},
	async "small screens: a phone, #small, and I'll squint"(is) {
		const tiny = (p) => p.evaluate(() => document.documentElement.classList.contains("tiny"));
		const m = await open("/", { ctx: { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true } }); is(await tiny(m), true); is(await m.isVisible("#sm-go"), false); await m.close();
		const p = await open("/#small"); is(await tiny(p), true);
		await p.click("#sm-go"); await sleep(300); is(await tiny(p), false); is(await card(p), "CYBABES");
	},
	async "popups: closing an ad rains them, all 11 before a repeat, never more than 30"(is) {
		const p = await open(); await sleep(400);
		const rain = () => p.evaluate(() => document.querySelector("#rail-left [aria-label^='Close ad']").click());
		await rain(); await sleep(2300);
		is(await p.evaluate(() => new Set([...document.querySelectorAll(".popup .bar span:first-child")].slice(0, 11).map((e) => e.textContent)).size), 11);
		await rain(); await rain(); await sleep(2300); is(await p.evaluate(() => document.querySelectorAll(".popup").length), 30);
	},
	async "browser tab: Still billing you, and the time away is billed"(is) {
		const p = await open(); await sleep(300);
		const hide = (h) => p.evaluate((h) => { Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); document.dispatchEvent(new Event("visibilitychange")); }, h);
		await hide(true); is(await p.title(), "Still billing you"); await sleep(3200); await hide(false);
		is(await p.title(), "CYBABES.org — Chrome Culture Quarterly"); await p.evaluate(() => document.getElementById("tab").click()); await sleep(200);
		const line = await p.evaluate(() => [...document.querySelectorAll("#bill li")].map((l) => l.textContent).find((l) => l.startsWith("Being somewhere else")) || "no such line");
		is(/seconds × [34]/.test(line) || line, true); // 3.2 seconds, or 4 on a busy computer
	},
	async "legal: opens from the editors' card, holds the keyboard, and closes again"(is) {
		const p = await open(); await sleep(300);
		const legal = () => p.evaluate(() => document.getElementById("joi").classList.contains("open"));
		is(await p.evaluate(() => HOLO.has("joi")), false); // she is not made for people who never get there
		await p.keyboard.press("ArrowDown"); await sleep(700);
		await p.click(".facts a[href='#legal']"); await sleep(500); is(await legal(), true);
		await p.mouse.wheel(0, 300); await p.keyboard.press("ArrowRight"); await sleep(800); is(await card(p), "Welcome Back, Chassis-Holders");
		const seen = new Set(); for (let i = 0; i < 12; i++) { await p.keyboard.press("Tab"); seen.add(await p.evaluate(() => document.activeElement.closest("#joi") ? "in" : document.activeElement === document.body ? "browser" : "out")); }
		is(seen.has("out"), false);
		await p.click("#joi-no"); is(await legal(), true); is(await text(p, "#joi-status") !== "By reading this, you have read it", true);
		for (let i = 0; i < 150 && !(await p.evaluate(() => HOLO_VIEWS.some((v) => v.name === "joi" && v.shown))); i++) await sleep(100);
		is(await p.evaluate(() => document.querySelectorAll("#joi-wires .w[d]").length), 6);
		await p.keyboard.press("Escape"); await sleep(500); is(await legal(), false);
		is(await p.evaluate(() => location.hash + "|" + document.documentElement.scrollTop + document.getElementById("stage").scrollTop + document.getElementById("viewport").scrollTop), "|000");
		await p.keyboard.press("ArrowRight"); await sleep(700); is(await card(p), "Vanta Jensen"); is(p.errors.join(), "");
		const q = await open("/#legal"); await sleep(400); is(await q.evaluate(() => document.getElementById("joi").classList.contains("open")), true); await q.click("#joi-yes"); await sleep(400); is(await q.evaluate(() => location.hash), "");
	},
	async "legal: Joi tells the truth (no cookies, two saved values, only Google Fonts)"(is) {
		const c = await browser.newContext(DESK), hosts = new Set(); c.on("request", (r) => { if (/^https?:/.test(r.url())) hosts.add(new URL(r.url()).host); });
		const p = await open("/", { ctx: c }); await sleep(500);
		for (const k of ["ArrowDown", "ArrowRight", "ArrowRight", "m", "Escape", "4", "3", "Escape"]) { await p.keyboard.press(k); await sleep(600); }
		await p.evaluate(() => { document.getElementById("audio").click(); document.getElementById("tab").click(); document.querySelector("#rail-left [aria-label^='Close ad']").click(); }); await sleep(1500);
		await p.reload(); await sleep(500);
		is((await c.cookies()).length, 0);
		is(await p.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].sort().join()), "cybabes-audio,cybabes-tab");
		is([...hosts].filter((h) => !h.startsWith("127.0.0.1")).sort().join(), "fonts.googleapis.com,fonts.gstatic.com");
	},
	async "holograms: all 23 arrive from the worker, and the cover is drawn"(is) {
		const p = await open(); await holograms(is, p);
	},
	async "holograms: all 23 arrive without a worker too"(is) {
		const p = await open("/", { before: () => { window.Worker = class { constructor() { throw new Error("no workers here"); } }; } }); await holograms(is, p);
	},
	async "no WebGL2: the text can be read, and pictures say SIGNAL LOST"(is) {
		const p = await open("/", { before: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === "webgl2" ? null : g.call(this, t, ...a); }; } });
		await sleep(400); is(await card(p), "CYBABES"); is(p.errors.join(), "");
		is(await p.evaluate(() => getComputedStyle(document.querySelector(".media.live .cap"), "::before").content), '"SIGNAL LOST. "');
	},
};
async function holograms(is, p) {
	const wait = async (f, arg) => { for (let i = 0; i < 300; i++) { if (await p.evaluate(f, arg)) return true; await sleep(100); } return false; };
	is(await wait((n) => n.every((x) => HOLO.has(x)), ALL), true);
	is(await wait(() => HOLO_VIEWS.filter((v) => v.shown && !v.card && !v.big).length === 11 && HOLO_VIEWS.some((v) => v.card && v.name === "vanta" && v.shown)), true);
	await sleep(1500);
	// more than nothing on every canvas that says it is drawn, except an ad that is just dissolving or forming
	is(await p.evaluate(() => HOLO_VIEWS.filter((v) => v.shown && !v.dying && v.born && performance.now() / 1000 - v.born > 1.6).filter((v) => { const d = v.ctx.getImageData(0, 0, v.w, v.h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n++; return n < 50; }).map((v) => v.name).join()), "");
	is(p.errors.join(), "");
}

const started = Date.now();
const queue = Object.entries(CHECKS).filter(([n]) => n.includes(wanted));
await Promise.all([0, 1, 2, 3].map(async () => {
	for (let job; (job = queue.shift()); ) {
		const [name, check] = job, wrong = [];
		try {
			await check((got, want) => { if (got !== want) wrong.push(`got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); });
		} catch (e) { wrong.push(e.message.split("\n")[0]); }
		if (wrong.length) failed++;
		lines.push(`${wrong.length ? "FAIL" : "ok  "} ${name}${wrong.map((w) => "\n       " + w).join("")}`);
	}
}));
await browser.close();
server.close();
console.log(lines.sort().join("\n"));
console.log(`${failed ? failed + " FAILED" : "all fine"}, ${((Date.now() - started) / 1000).toFixed(0)} s`);
process.exitCode = failed ? 1 : 0;
