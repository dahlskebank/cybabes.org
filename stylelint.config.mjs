// Stylelint — the CSS half of the build gate (html-validate is the HTML half).
// Runs on `npm run build` via `lint:css`, BEFORE eleventy, so a broken
// stylesheet fails the deploy instead of shipping silently.
//
// Preset: config-recommended = "possible errors" only (parse errors, duplicate
// selectors, unknown units/properties, invalid hex, …). NOT config-standard:
// that adds ~250 formatting opinions on this codebase and formatting is
// Prettier's job.
//
// Origin: 2026-08-27 — a `*/` inside a header comment ("/order/*/") closed the
// comment early and silently killed 5 rules in order-tool.css for 3 months.
export default {
	extends: ["stylelint-config-recommended"],
	rules: {
		// Notorious for false positives. Off, as in the boilerplate.
		"no-descending-specificity": null,
		// OFF UNTIL THE STYLES STEP: style.css is still the prototype's 15
		// rounds stacked on top of each other, so later blocks repeat earlier
		// selectors on purpose (87 times). Remove this line when the file has
		// one place per component (docs/briefs/cybabes.md → Styles).
		"no-duplicate-selectors": null,
		// "exclude" is valid in the standard mask shorthand, and Chrome takes
		// it in the -webkit- alias too. The linter's list only knows the old one.
		"declaration-property-value-no-unknown": [true, { ignoreProperties: { "-webkit-mask": "/exclude/" } }],
	},
};
