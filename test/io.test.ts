import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {describe, expect, it} from 'vitest';

import {encrypt} from '../lib/encryption.js';
import {jsonLoad, jsonSave, textLoad, textSave} from '../lib/io.js';

const makeTempDir = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'http-server-io-'));

describe('text files', () => {
	it('saves and loads text', () => {
		const filename = path.join(makeTempDir(), 'content.txt');
		textSave(filename, 'hello world');

		expect(textLoad(filename)).toBe('hello world');
	});

	it('reports unreadable files', () => {
		const filename = path.join(makeTempDir(), 'missing.txt');

		expect(() => textLoad(filename)).toThrow(`The file "${filename}" cannot be read`);
	});

	it('reports unwritable files', () => {
		const filename = path.join(makeTempDir(), 'missing', 'content.txt');

		expect(() => {
			textSave(filename, 'data');
		}).toThrow(`The file "${filename}" cannot be written`);
	});
});

describe('JSON files', () => {
	it('saves and loads JSON', () => {
		const filename = path.join(makeTempDir(), 'data.json');
		jsonSave(filename, {value: 42});

		expect(jsonLoad(filename)).toStrictEqual({value: 42});
	});

	it('parses ISO date strings into dates', () => {
		const filename = path.join(makeTempDir(), 'data.json');
		jsonSave(filename, {created: new Date('2023-11-14T22:13:20.000Z')});

		expect(jsonLoad(filename)).toStrictEqual({created: new Date('2023-11-14T22:13:20.000Z')});
	});

	it('parses legacy MS Ajax date strings into dates', () => {
		const filename = path.join(makeTempDir(), 'data.json');
		jsonSave(filename, {positive: '/Date(1700000000000)/', negative: '/Date(-1000)/'});

		expect(jsonLoad(filename)).toStrictEqual({positive: new Date(1_700_000_000_000), negative: new Date(-1000)});
	});

	it('loads encrypted JSON', () => {
		const filename = path.join(makeTempDir(), 'data.enc');
		textSave(filename, encrypt(Buffer.from(JSON.stringify({secret: true})), 'key').toString('base64'));

		expect(jsonLoad(filename, 'key')).toStrictEqual({secret: true});
	});

	it('reports invalid JSON', () => {
		const filename = path.join(makeTempDir(), 'data.json');
		textSave(filename, 'not json');

		expect(() => jsonLoad(filename)).toThrow(`The content "not json" of the file "${filename}" is not valid json`);
	});
});
