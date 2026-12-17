import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

const page = await readFile(new URL('../src/routes/+page.svelte', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/app.css', import.meta.url), 'utf8');

function cssRule(selector) {
	const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const match = styles.match(new RegExp(`${escapedSelector}\\s*\\{(?<body>[^}]*)\\}`));
	assert.ok(match?.groups?.body, `${selector} must have a CSS rule`);
	return match.groups.body;
}

test('install downloads retain centralized release asset bindings', () => {
	assert.match(page, /releaseState\.status === 'ready' \? releaseState\.assets\[p\.id\] : undefined/);
	assert.match(page, /asset\?\.name \?\? `\$\{msgs\.dl_latest_release\(\)\} · \$\{p\.ext\}`/);
	assert.match(page, /href=\{asset\?\.url \?\? RELEASES_URL\}/);
});

test('install section uses the shared heading and cardless OS groups', () => {
	const installSection = page.slice(page.indexOf('<section class="landing-section install-section"'));

	assert.match(installSection, /<div class="section-head">/);
	assert.match(installSection, /{#each INSTALL_GROUPS as group \(group\.id\)}/);
	assert.match(installSection, /<div class="install-platform-group">/);
	assert.match(installSection, /<article class="install-card">/);
	assert.doesNotMatch(installSection, /f-card install-card/);
	assert.match(cssRule('.install-grid'), /grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)/);
	assert.match(cssRule('.install-platform-group + .install-platform-group'), /border-left:\s*1px solid hsl\(var\(--border\)\)/);
	assert.match(cssRule('.install-card + .install-card'), /border-top:\s*1px solid hsl\(var\(--border\)\)/);
});

test('install icons are unboxed and source build spans the section', () => {
	const iconRule = cssRule('.install-card-icon');
	const releaseButtonRule = cssRule('.btn-ghost.install-release');

	assert.match(iconRule, /color:\s*hsl\(var\(--c-pepo\)\)/);
	assert.doesNotMatch(iconRule, /background:|border:/);
	assert.match(releaseButtonRule, /height:\s*36px/);
	assert.match(releaseButtonRule, /padding:\s*0/);
	assert.match(releaseButtonRule, /width:\s*36px/);
	assert.match(cssRule('.build-section'), /border-top:\s*1px solid hsl\(var\(--border\)\)/);
	assert.match(cssRule('.code-block'), /max-width:\s*none/);
});

test('mobile install downloads stack with horizontal separators', () => {
	const mobileStyles = styles.slice(styles.indexOf('@media (max-width: 767px)'));

	assert.match(mobileStyles, /\.install-grid\s*\{[^}]*grid-template-columns:\s*1fr/s);
	assert.match(mobileStyles, /\.install-platform-group \+ \.install-platform-group\s*\{[^}]*border-left:\s*0;[^}]*border-top:\s*1px solid hsl\(var\(--border\)\)/s);
});
