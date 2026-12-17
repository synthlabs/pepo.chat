import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

const page = await readFile(new URL('../src/routes/+page.svelte', import.meta.url), 'utf8');
const installPanel = await readFile(
	new URL('../src/lib/components/InstallPanel.svelte', import.meta.url),
	'utf8'
);
const styles = await readFile(new URL('../src/app.css', import.meta.url), 'utf8');

function cssRule(selector) {
	const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const match = styles.match(new RegExp(`${escapedSelector}\\s*\\{(?<body>[^}]*)\\}`));
	assert.ok(match?.groups?.body, `${selector} must have a CSS rule`);
	return match.groups.body;
}

test('install downloads retain centralized release asset bindings', () => {
	assert.match(page, /<InstallPanel \{releaseState\} \/>/);
	assert.match(
		installPanel,
		/releaseState\.status === 'ready' \? releaseState\.assets\[current\.id\] : undefined/
	);
	assert.match(
		installPanel,
		/currentAsset\?\.name \?\? `\$\{msgs\.dl_latest_release\(\)\} · \$\{current\.ext\}`/
	);
	assert.match(installPanel, /href=\{currentAsset\?\.url \?\? RELEASES_URL\}/);
});

test('install section uses shared heading, platform radios, and flat primary card', () => {
	const installSection = page.slice(page.indexOf('<section class="landing-section install-section"'));

	assert.match(installSection, /<div class="section-head">/);
	assert.match(installPanel, /<div class="platform-radios" role="radiogroup"/);
	assert.match(installPanel, /<article class="install-primary-card">/);
	assert.match(cssRule('.install-primary-card'), /border:\s*1px solid hsl\(var\(--border\)\)/);
	assert.doesNotMatch(cssRule('.install-primary-card'), /box-shadow:/);
});

test('install icon is unboxed and source build disclosure spans the section', () => {
	const iconRule = cssRule('.install-primary-icon');

	assert.match(iconRule, /color:\s*hsl\(var\(--c-pepo\)\)/);
	assert.doesNotMatch(iconRule, /background:|border:/);
	assert.match(installPanel, /<details class="build-details">/);
	assert.match(cssRule('.build-details'), /border-top:\s*1px solid hsl\(var\(--border\)\)/);
	assert.match(cssRule('.code-block'), /max-width:\s*none/);
});

test('install steps use a 3-column grid on desktop and stack cleanly on mobile', () => {
	const stepsRule = cssRule('.install-steps');
	const mobileStyles = styles.slice(styles.indexOf('@media (max-width: 767px)'));

	assert.match(stepsRule, /display:\s*grid/);
	assert.match(stepsRule, /grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)/);
	assert.match(mobileStyles, /\.install-steps\s*\{[^}]*grid-template-columns:\s*1fr/s);
	assert.match(mobileStyles, /\.install-primary-card\s*\{[^}]*padding:\s*18px 20px/s);
});
