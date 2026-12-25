/*
 * Stops the build if there is a stray file in the project root: a screenshot, a log, a forgotten test.
 * (npm run check:root, first in `npm run build`.) Before this, one such file was committed and published.
 *
 * A new file that really belongs in the root (a tool's config): add it to the list.
 */

const fs = require("fs");
const path = require("path");

const BELONGS = new Set([
	// folders
	"src", "scripts", "docs", "tests", "archive", "_temp", "_site", "node_modules", ".cache",
	".git", ".vscode", ".claude", ".superpowers", ".worktrees",
	// entry points
	"README.md", "CLAUDE.md", "CLAUDE.local.md", "LICENSE",
	// config
	"package.json", "package-lock.json", "eleventy.config.js", "stylelint.config.mjs", "deploy.sh",
	".editorconfig", ".gitignore", ".npmrc", ".prettierrc.json", ".prettierignore", ".stylelintignore",
	".htmlvalidate.json", ".env", ".env.example",
]);

const strays = fs.readdirSync(path.join(__dirname, "..")).filter((name) => !BELONGS.has(name));
if (strays.length) {
	console.error(`check-root: problem, ${strays.length} thing(s) in the project root that don't belong there: ${strays.join(", ")}`);
	console.error("  Scratch, screenshots and logs go in _temp/, documents in docs/. If it belongs here, add it to scripts/check-root.js");
	process.exit(1);
}
console.log("check-root: nothing stray in the project root");
