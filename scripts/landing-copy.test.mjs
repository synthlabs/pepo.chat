import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

const locales = {
	en: JSON.parse(await readFile(new URL('../messages/en.json', import.meta.url), 'utf8')),
	ru: JSON.parse(await readFile(new URL('../messages/ru.json', import.meta.url), 'utf8'))
};

const requiredKeys = [
	'nav_download',
	'hero_chip_updates',
	'hero_chip_no_extensions',
	'hero_chip_unaffiliated',
	'hero_feature_emotes',
	'hero_feature_platforms',
	'hero_feature_open_source',
	...Array.from({ length: 24 }, (_, i) => `mock_chat_${String(i + 1).padStart(2, '0')}`)
];

const emoteTokensByKey = {
	mock_chat_01: ['POGGERS'],
	mock_chat_02: ['KEKW'],
	mock_chat_04: ['monkaS'],
	mock_chat_05: ['EZ'],
	mock_chat_06: ['catJAM'],
	mock_chat_07: ['POGGERS'],
	mock_chat_09: ['PepeLaugh'],
	mock_chat_10: ['Sadge'],
	mock_chat_11: ['OMEGALUL'],
	mock_chat_13: ['catJAM'],
	mock_chat_14: ['KEKW'],
	mock_chat_15: ['monkaS'],
	mock_chat_16: ['EZ'],
	mock_chat_17: ['Pog'],
	mock_chat_18: ['PepeHands'],
	mock_chat_19: ['widepeepoHappy'],
	mock_chat_20: ['LULW'],
	mock_chat_21: ['Pepega'],
	mock_chat_22: ['GIGACHAD'],
	mock_chat_23: ['NOOOO', 'COPIUM'],
	mock_chat_24: ['Prayge', 'NODDERS']
};

test('landing copy has required keys in every locale', () => {
	for (const [locale, messages] of Object.entries(locales)) {
		for (const key of requiredKeys) {
			assert.equal(typeof messages[key], 'string', `${locale}.${key} must be a string`);
			assert.notEqual(messages[key].trim(), '', `${locale}.${key} must not be empty`);
		}
	}
});

test('localized mock chat preserves emote tokens', () => {
	for (const [locale, messages] of Object.entries(locales)) {
		for (const [key, tokens] of Object.entries(emoteTokensByKey)) {
			for (const token of tokens) {
				assert.match(messages[key], new RegExp(`(^|\\s)${token}(\\s|$)`), `${locale}.${key} must contain ${token}`);
			}
		}
	}
});

test('visitor-facing landing copy avoids implementation-stack jargon', () => {
	for (const [locale, messages] of Object.entries(locales)) {
		for (const [key, value] of Object.entries(messages)) {
			if (key === '$schema' || typeof value !== 'string') continue;
			assert.doesNotMatch(value, /\b(tauri|svelte)\b/i, `${locale}.${key} must not mention implementation stack jargon`);
		}
	}
});
