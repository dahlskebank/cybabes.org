/*
 * ============================================================
 *  DATA CHECK  —  scripts/check-data.js   (npm run check:data)
 * ============================================================
 *  Runs first in `npm run build`. The texts in src/_data/cybabes/
 *  refer to each other by name: an ad names its company, a card
 *  names its hologram. A typo there gives no error from Eleventy,
 *  only a broken page. This finds it, and says where.
 *
 *  It never judges the text itself: write what you like.
 * ============================================================
 */

const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "..", "src", "_data", "cybabes");
const problems = [];
const data = {};
for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith(".json"))) {
	try {
		data[path.basename(file, ".json")] = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8"));
	} catch (err) {
		problems.push(`${file} is not valid JSON: ${err.message}. (A missing or extra comma? A " inside a text must be written \\")`);
	}
}

const names = (o) => Object.keys(o).filter((k) => !k.startsWith("_"));
const oneOf = (value, list, where) => {
	if (!list.includes(value)) problems.push(`${where}: "${value}" is unknown. Choose from: ${list.join(", ")}`);
};
const filled = (item, keys, where) => {
	for (const k of keys) if (item[k] === undefined || item[k] === "") problems.push(`${where}: "${k}" is missing`);
};

if (!problems.length) {
	const { companies, ads, sponsors, bill, babes, upgrades, editors, issue, popups, ticker, holograms, legal } = data;
	const co = names(companies), holo = names(holograms), prices = names(bill.prices);

	for (const k of co) {
		filled(companies[k], ["name", "class", "colour", "hologram", "jingle"], `companies.json, ${k}`);
		oneOf(companies[k].hologram, holo, `companies.json, ${k}, hologram`);
	}
	ads.forEach((ad, i) => {
		const where = `ads.json, ad ${i + 1} (${ad.headline})`;
		filled(ad, ["headline", "line", "button", "reply", "buttonReply"], where);
		oneOf(ad.company, co, where + ", company");
		oneOf(ad.format, ["wide", "tall"], where + ", format");
		oneOf(ad.layout, ad.format === "wide" ? ["left", "right", "big", "max", "mid"] : ["top", "low", "big", "max", "mid"], where + ", layout");
		for (const b of ad.bill || []) oneOf(b, prices, where + ", bill");
	});
	// 5 wide and 6 tall boxes, and never the same company twice in one format
	for (const [format, boxes] of [["wide", 5], ["tall", 6]]) {
		const n = new Set(ads.filter((a) => a.format === format).map((a) => a.company)).size;
		if (n <= boxes) problems.push(`ads.json: only ${n} companies have a ${format} ad. ${boxes} are on screen at once, so at least ${boxes + 1} are needed`);
	}
	for (const k of names(sponsors)) oneOf(sponsors[k].company, co, `sponsors.json, ${k}, company`);
	for (const [file, list] of [["babes.json", babes], ["upgrades.json", upgrades], ["editors.json", [editors]], ["issue.json", [issue.cover]]]) {
		for (const card of list) {
			for (const pic of card.products || [card]) {
				const where = `${file}, ${card.name || card.title || "cover"}`;
				filled(pic, ["hologram", "colour", "alt"], where);
				oneOf(pic.hologram, holo, where + ", hologram");
			}
		}
	}
	for (const b of babes) for (const s of b.specs) if (!Array.isArray(s.point) || s.point.length !== 3) problems.push(`babes.json, ${b.name}, ${s.label}: "point" must be three numbers`);
	for (const id of ["knees", "stem"]) if (!upgrades.some((u) => u.id === id)) problems.push(`upgrades.json: no review with "id": "${id}". Its script looks for that id`);
	// The only way in to the legal popup is one word on the editors' card
	const door = editors.facts.find((f) => f.link && f.link.to === "#legal");
	if (!door) problems.push('editors.json, facts: no fact has "link": { "word": …, "to": "#legal" }. Nobody can reach the legal popup');
	else if (!door.label.includes(door.link.word)) problems.push(`editors.json, facts: the label "${door.label}" does not contain the link word "${door.link.word}"`);
	for (const c of legal.clauses) { filled(c, ["title", "text"], `legal.json, ${c.title}`); oneOf(c.side, ["left", "right"], `legal.json, ${c.title}, side`); if (!Array.isArray(c.point) || c.point.length !== 3) problems.push(`legal.json, ${c.title}: "point" must be three numbers`); }
	if (!Array.isArray(bill.collected) || !bill.collected.length) problems.push('bill.json: "collected" needs at least one thing for The Union to take');
	popups.forEach((p, i) => filled(p, ["title", "big", "text", "link"], `popups.json, popup ${i + 1}`));
	ticker.feed.forEach((l, i) => { if (!(l.tag && (l.up || l.down)) && !l.news && !l.alert) problems.push(`ticker.json, feed, line ${i + 1}: needs tag + up, tag + down, news or alert`); });
}

if (problems.length) {
	console.error(`check-data: ${problems.length} problem(s) in src/_data/cybabes/`);
	for (const p of problems) console.error("  " + p);
	process.exit(1);
}
console.log("check-data: all names in src/_data/cybabes/ match");
