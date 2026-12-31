import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import forge from 'node-forge';
import {describe, expect, it} from 'vitest';

import {generateCertificate, generateX509Certificate, loadCertificate} from '../lib/certificate.js';

const makeTempDir = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'http-server-cert-'));

describe('certificate', () => {
	it('loads certificate and key files', () => {
		const directory = makeTempDir();
		fs.writeFileSync(path.join(directory, 'certificate.key'), 'KEY');
		fs.writeFileSync(path.join(directory, 'certificate.cert'), 'CERT');
		const previous = process.cwd();
		process.chdir(directory);

		try {
			expect(loadCertificate()).toStrictEqual({key: 'KEY', cert: 'CERT'});
		} finally {
			process.chdir(previous);
		}
	});

	it('generates a self-signed localhost certificate', () => {
		const certificate = generateCertificate();

		expect(certificate.key).toContain('BEGIN');
		expect(certificate.cert).toContain('-----BEGIN CERTIFICATE-----');
		const parsed = forge.pki.certificateFromPem(certificate.cert);
		expect(parsed.validity.notAfter.getFullYear()).toBeGreaterThan(parsed.validity.notBefore.getFullYear());
	});

	it('generates a certificate for custom alternative names', () => {
		const certificate = generateX509Certificate([{type: 2, value: 'example.test'}]);

		expect(certificate.cert).toContain('-----BEGIN CERTIFICATE-----');
	});
});
