import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

const source = await readFile(
	new URL('../src/lib/components/HeroChatMock.svelte', import.meta.url),
	'utf8'
);
const mockChatSource = await readFile(
	new URL('../src/lib/chat/mock-chat.ts', import.meta.url),
	'utf8'
);

const badgeAssets = [
	['broadcaster', 'broadcaster.png'],
	['mod', 'moderator.png'],
	['vip', 'vip.png'],
	['subscriber-1', 'subscriber-1.png'],
	['subscriber-2', 'subscriber-2.png'],
	['subscriber-3', 'subscriber-3.png']
];

const expectedEmotes = {
	KEKW: 'https://cdn.betterttv.net/emote/5e9c6c187e090362f8b0b9e8/2x',
	catJAM: 'https://cdn.betterttv.net/emote/5f1b0186cf6d2144653d2970/2x',
	monkaS: 'https://cdn.betterttv.net/emote/56e9f494fff3cc5c35e5287e/2x',
	EZ: 'https://cdn.betterttv.net/emote/5590b223b344e2c42a9e28e3/2x',
	POGGERS: 'https://cdn.betterttv.net/emote/58ae8407ff7b7276f8e594f2/2x',
	OMEGALUL: 'https://cdn.betterttv.net/emote/583089f4737a8e61abb0186b/2x',
	PepeLaugh: 'https://cdn.betterttv.net/emote/5c548025009a2e73916b3a37/2x',
	Sadge: 'https://cdn.betterttv.net/emote/5e0fa9d40550d42106b8a489/2x',
	Pog: 'https://cdn.frankerfacez.com/emoticon/210748/2',
	PepeHands: 'https://cdn.frankerfacez.com/emoticon/231552/2',
	widepeepoHappy: 'https://cdn.frankerfacez.com/emoticon/270930/2',
	LULW: 'https://cdn.frankerfacez.com/emoticon/139407/2',
	Pepega: 'https://cdn.frankerfacez.com/emoticon/243789/2',
	GIGACHAD: 'https://cdn.7tv.app/emote/01F6MZGCNG000255K4X1K7NTHR/2x.webp',
	NOOOO: 'https://cdn.7tv.app/emote/01F6MKTFTG0009C9ZSNZTFV2ZF/2x.webp',
	COPIUM: 'https://cdn.7tv.app/emote/01F6ME7ADR0000WDA7ERT9H30R/2x.webp',
	Prayge: 'https://cdn.7tv.app/emote/01F6NACCD80006SZ7ZW5FMWKWK/2x.webp',
	NODDERS: 'https://cdn.7tv.app/emote/01F6MDFCSR0000WDA7ERT623YT/2x.webp'
};

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function emoteCatalogSource() {
	const match = mockChatSource.match(/\nexport const EMOTES = \{(?<catalog>[\s\S]*?)\n\} as const;/);
	assert.ok(match?.groups?.catalog, 'EMOTES catalog must exist');
	return match.groups.catalog;
}

function functionBody(name) {
	const functionStart = source.indexOf(`function ${name}(`);
	assert.notEqual(functionStart, -1, `${name} must exist`);

	const bodyStart = source.indexOf('{', functionStart);
	let depth = 0;

	for (let index = bodyStart; index < source.length; index += 1) {
		if (source[index] === '{') depth += 1;
		if (source[index] === '}') depth -= 1;
		if (depth === 0) return source.slice(bodyStart, index + 1);
	}

	assert.fail(`${name} must have a complete function body`);
}

test('chat messages and floating emotes use independent identity sequences', () => {
	const pushMessage = functionBody('pushMessage');
	const spawnFloater = functionBody('spawnFloater');

	assert.match(source, /let nextMessageId = 0;/);
	assert.match(source, /let nextFloaterId = 0;/);
	assert.doesNotMatch(source, /\blet nextId\b/);

	assert.match(pushMessage, /id: nextMessageId,/);
	assert.match(pushMessage, /nextMessageId \+= 1;/);
	assert.doesNotMatch(pushMessage, /\bnextFloaterId\b/);

	assert.match(spawnFloater, /id: `f\$\{nextFloaterId\}`,/);
	assert.match(spawnFloater, /nextFloaterId \+= 1;/);
	assert.doesNotMatch(spawnFloater, /\bnextMessageId\b/);
});

test('chat row background remains keyed to message identity', () => {
	assert.match(source, /class:alt=\{message\.id % 2 === 1\}/);
});

test('emote catalog uses a fixed provider subset', () => {
	const catalog = emoteCatalogSource();

	for (const [token, url] of Object.entries(expectedEmotes)) {
		assert.ok(catalog.includes(`${token}: '${url}'`), `${token} must use ${url}`);
	}

	assert.equal(catalog.match(/https:\/\//g)?.length, 18);
	assert.equal(catalog.match(/https:\/\/cdn\.betterttv\.net\/emote\//g)?.length, 8);
	assert.equal(catalog.match(/https:\/\/cdn\.frankerfacez\.com\/emoticon\//g)?.length, 5);
	assert.equal(catalog.match(/https:\/\/cdn\.7tv\.app\/emote\//g)?.length, 5);
});

test('badge catalog uses bundled 72px Twitch assets', async () => {
	assert.match(mockChatSource, /export type Badge = keyof typeof BADGE_IMAGES;/);

	for (const [badge, filename] of badgeAssets) {
		const key = badge.includes('-') ? `'${badge}'` : badge;
		assert.match(mockChatSource, new RegExp(`${key}: '/badges/hero-chat/${filename}'`));

		const image = await readFile(
			new URL(`../static/badges/hero-chat/${filename}`, import.meta.url)
		);
		assert.deepEqual(image.subarray(0, 8), pngSignature, `${filename} must be a PNG`);
		assert.equal(image.readUInt32BE(16), 72, `${filename} must be 72px wide`);
		assert.equal(image.readUInt32BE(20), 72, `${filename} must be 72px tall`);
	}
});

test('subscriber stand-ins are stable per mock user', () => {
	const expectedBadges = new Map([
		['gamer_kim', "['subscriber-1']"],
		['kappa_kate', "['subscriber-2', 'vip']"],
		['subscriber99', "['subscriber-3']"],
		['oldtimer', "['subscriber-1']"],
		['emote_enjoyer', "['subscriber-2']"],
		['vibecat', "['subscriber-3']"]
	]);

	for (const [user, badges] of expectedBadges) {
		const entry = mockChatSource.split('\n').find((line) => line.includes(`user: '${user}'`));
		assert.ok(entry, `${user} must remain in the chat pool`);
		assert.ok(entry.includes(`badges: ${badges}`), `${user} must use ${badges}`);
	}
});

test('badges render as decorative 18px images without placeholder colors', () => {
	assert.match(
		source,
		/<img class="chat-badge" src=\{BADGE_IMAGES\[badge\]\} alt="" width="18" height="18" \/>/
	);
	assert.match(source, /\.chat-badge \{[^}]*height: 18px;[^}]*object-fit: contain;[^}]*width: 18px;/s);
	assert.doesNotMatch(source, /BADGE_COLORS/);
	assert.doesNotMatch(source, /<span class="chat-badge"/);
});
