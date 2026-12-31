import {describe, expect, it} from 'vitest';

import {decrypt, encrypt} from '../lib/encryption.js';

describe('encryption', () => {
	it('round-trips encrypted content', () => {
		const content = Buffer.from('secret configuration content');
		const encrypted = encrypt(content, 'passphrase');

		expect(encrypted.length).toBeGreaterThan(content.length);
		expect(decrypt(encrypted, 'passphrase').toString()).toBe('secret configuration content');
	});

	it('uses a fresh initialization vector for each encryption', () => {
		const content = Buffer.from('same content');
		const first = encrypt(content, 'passphrase');
		const second = encrypt(content, 'passphrase');

		expect(first.subarray(0, 16)).not.toStrictEqual(second.subarray(0, 16));
	});

	it('produces different plaintext with the wrong passphrase', () => {
		const encrypted = encrypt(Buffer.from('secret'), 'passphrase');

		expect(decrypt(encrypted, 'wrong').toString()).not.toBe('secret');
	});
});
