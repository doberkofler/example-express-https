import fs from 'node:fs';

import {decrypt} from './encryption.js';

const reISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d*(?:Z|[+-][\d:]*)?$/u;
const reMsAjax = /^\/Date\((?<value>d|-|.*)\)[/|\\]$/u;

/**
 * Parse JSON date strings into Date values.
 *
 * @param _key - the JSON property key
 * @param value - the JSON property value
 * @returns the parsed value
 */
const jsonDateParser = (_key: string, value: unknown): unknown => {
	if (typeof value === 'string') {
		if (reISO.test(value)) {
			return new Date(value);
		}

		const match = reMsAjax.exec(value);
		const content = match?.groups?.['value'];
		if (content !== undefined) {
			const [first = '', second = '0'] = content.split(/[-+,.]/u);
			return new Date(first !== '' ? Number(first) : 0 - Number(second));
		}
	}

	return value;
};

/**
 * Load a text file.
 *
 * @param filename - the file to read
 * @returns the file content
 */
export const textLoad = (filename: string): string => {
	try {
		return fs.readFileSync(filename, 'utf8');
	} catch {
		throw new Error(`The file "${filename}" cannot be read`);
	}
};

/**
 * Save a text file.
 *
 * @param filename - the file to write
 * @param data - the text content
 */
export const textSave = (filename: string, data: string): void => {
	try {
		fs.writeFileSync(filename, data, {});
	} catch {
		throw new Error(`The file "${filename}" cannot be written`);
	}
};

/**
 * Load a JSON file.
 *
 * @param filename - the file to read
 * @param encryptionKey - optional key for encrypted content
 * @returns the parsed JSON value
 */
export const jsonLoad = (filename: string, encryptionKey = ''): unknown => {
	let data = textLoad(filename);

	if (encryptionKey !== '') {
		const buffer = decrypt(Buffer.from(data, 'base64'), encryptionKey);
		data = buffer.toString();
	}

	try {
		const parsed: unknown = JSON.parse(data, jsonDateParser);
		return parsed;
	} catch {
		throw new Error(`The content "${data}" of the file "${filename}" is not valid json`);
	}
};

/**
 * Save a JSON file.
 *
 * @param filename - the file to write
 * @param value - the value to serialize
 */
export const jsonSave = (filename: string, value: unknown): void => {
	const data = JSON.stringify(value);
	textSave(filename, data);
};
