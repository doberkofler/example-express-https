import crypto from 'node:crypto';

const algorithm = 'aes-256-ctr';

/**
 * Derive the encryption key used by the legacy configuration format.
 *
 * @param encryptionKey - the passphrase
 * @returns a 32 character key
 */
const deriveKey = (encryptionKey: string): string => crypto.createHash('sha256').update(encryptionKey).digest('base64').slice(0, 32);

/**
 * Encrypt a buffer.
 *
 * @param buffer - the plain content
 * @param encryptionKey - the passphrase
 * @returns the initialization vector followed by the ciphertext
 */
export const encrypt = (buffer: Buffer, encryptionKey: string): Buffer => {
	const key = deriveKey(encryptionKey);
	const iv = crypto.randomBytes(16);
	const cipher = crypto.createCipheriv(algorithm, key, iv);

	return Buffer.concat([iv, cipher.update(buffer), cipher.final()]);
};

/**
 * Decrypt a buffer produced by {@link encrypt}.
 *
 * @param buffer - the initialization vector followed by the ciphertext
 * @param encryptionKey - the passphrase
 * @returns the plain content
 */
export const decrypt = (buffer: Buffer, encryptionKey: string): Buffer => {
	const key = deriveKey(encryptionKey);
	const iv = buffer.subarray(0, 16);
	const rest = buffer.subarray(16);
	const decipher = crypto.createDecipheriv(algorithm, key, iv);

	return Buffer.concat([decipher.update(rest), decipher.final()]);
};
