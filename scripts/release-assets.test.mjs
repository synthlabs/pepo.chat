import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveReleaseAssets } from '../src/lib/platform.ts';

const tag = 'app-0.2.26-3b1084f';
const releaseUrl = `https://github.com/synthlabs/pepo/releases/download/${tag}`;
const assetNames = {
	macos: 'Pepo_0.2.26_universal.dmg',
	windows: 'Pepo_0.2.26_x64-setup.exe',
	'linux-deb': 'Pepo_0.2.26_amd64.deb',
	'linux-rpm': 'Pepo-0.2.26-1.x86_64.rpm',
	'linux-app': 'Pepo_0.2.26_amd64.AppImage'
};

function githubAsset(name) {
	return { name, browser_download_url: `${releaseUrl}/${name}` };
}

test('resolves exact unsigned release assets for every platform', () => {
	const assets = resolveReleaseAssets({
		tag_name: tag,
		assets: [
			githubAsset('latest.json'),
			...Object.values(assetNames).flatMap((name) => [
				githubAsset(`${name}.sig`),
				githubAsset(name)
			])
		]
	});

	for (const [platformId, name] of Object.entries(assetNames)) {
		assert.deepEqual(assets[platformId], {
			name,
			url: `${releaseUrl}/${name}`
		});
	}
});

test('leaves a platform unresolved when its unsigned asset is missing', () => {
	const assets = resolveReleaseAssets({
		assets: [githubAsset(`${assetNames.windows}.sig`), githubAsset(assetNames.macos)]
	});

	assert.equal(assets.windows, undefined);
	assert.equal(assets.macos?.name, assetNames.macos);
});

test('rejects malformed release payloads', () => {
	assert.throws(() => resolveReleaseAssets({ tag_name: tag }), /missing assets/);
	assert.throws(() => resolveReleaseAssets(null), /missing assets/);
});
