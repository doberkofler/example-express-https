import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {ZodError} from 'zod';
import {afterEach, describe, expect, it, vi} from 'vitest';

import {configLoad, parseArguments} from '../lib/config.js';
import {encrypt} from '../lib/encryption.js';

const makeTempDir = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'http-server-config-'));

describe('configLoad', () => {
	it('loads a configuration with defaults', () => {
		const directory = makeTempDir();
		const filename = path.join(directory, 'config.json');
		fs.writeFileSync(filename, JSON.stringify({users: [{username: 'admin', password: 'secret'}]}));

		const config = configLoad(filename);

		expect(config.port).toBe(443);
		expect(config.generateCentificate).toBe(false);
		expect(config.users).toStrictEqual([{username: 'admin', password: 'secret'}]);
	});

	it('accepts explicit values and nulls', () => {
		const directory = makeTempDir();
		const filename = path.join(directory, 'config.json');
		fs.writeFileSync(filename, JSON.stringify({port: 8443, generateCentificate: true, users: [{username: 'a', password: 'b'}]}));

		const config = configLoad(filename);
		expect(config).toStrictEqual({port: 8443, generateCentificate: true, users: [{username: 'a', password: 'b'}]});

		fs.writeFileSync(filename, JSON.stringify({port: null, generateCentificate: null, users: [{username: 'a', password: 'b'}]}));
		const nullable = configLoad(filename);
		expect(nullable.port).toBeNull();
		expect(nullable.generateCentificate).toBeNull();
	});

	it('loads encrypted configuration content', () => {
		const directory = makeTempDir();
		const filename = path.join(directory, 'config.enc');
		const payload = JSON.stringify({users: [{username: 'admin', password: 'secret'}]});
		fs.writeFileSync(filename, encrypt(Buffer.from(payload), 'key').toString('base64'));

		const config = configLoad(filename, 'key');
		expect(config.users[0]?.username).toBe('admin');
	});

	it('rejects invalid configuration', () => {
		const directory = makeTempDir();
		const filename = path.join(directory, 'config.json');

		fs.writeFileSync(filename, JSON.stringify({port: 0, users: []}));
		expect(() => configLoad(filename)).toThrow(ZodError);

		fs.writeFileSync(filename, JSON.stringify({users: []}));
		expect(() => configLoad(filename)).toThrow(ZodError);

		fs.writeFileSync(filename, JSON.stringify({users: [{username: '', password: 'x'}]}));
		expect(() => configLoad(filename)).toThrow(ZodError);

		fs.writeFileSync(filename, JSON.stringify({users: [{username: 'a', password: 'b'}], extra: true}));
		expect(() => configLoad(filename)).toThrow(ZodError);
	});
});

describe('parseArguments', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('defaults to config.json', () => {
		vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'index.js']);

		expect(parseArguments()).toBe('config.json');
	});

	it('returns an existing configuration filename', () => {
		const directory = makeTempDir();
		const filename = path.join(directory, 'custom.json');
		fs.writeFileSync(filename, '{}');
		vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'index.js', filename]);

		expect(parseArguments()).toBe(filename);
	});

	it('exits for a missing configuration filename', () => {
		const stdout = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
		const stderr = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
		vi.spyOn(process, 'exit').mockImplementation(() => {
			throw new Error('exit');
		});
		vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'index.js', '/does/not/exist.json']);

		expect(() => parseArguments()).toThrow('exit');
		expect(stdout).toHaveBeenCalledWith('Usage: node index.js <configfile>\n');
		expect(stderr).toHaveBeenCalledWith('ERROR: configuration file "/does/not/exist.json" does not exist\n');
	});

	it('exits for too many arguments', () => {
		const stdout = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
		const stderr = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
		vi.spyOn(process, 'exit').mockImplementation(() => {
			throw new Error('exit');
		});
		vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'index.js', 'a', 'b']);

		expect(() => parseArguments()).toThrow('exit');
		expect(stdout).toHaveBeenCalledWith('Usage: node index.js <configfile>\n');
		expect(stderr).toHaveBeenCalledWith('ERROR: invalid number of arguments\n');
	});
});
