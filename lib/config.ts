import fs from 'node:fs';

import {z} from 'zod';

import {jsonLoad} from './io.js';

const userObject = z
	.object({
		username: z.string().min(1),
		password: z.string().min(1),
	})
	.strict();

const configObject = z
	.object({
		port: z.number().int().gte(1).lte(65_535).nullable().default(443),
		generateCentificate: z.boolean().nullable().default(false),
		users: z.array(userObject).min(1),
	})
	.strict();
export type configType = z.infer<typeof configObject>;

/**
 * Show a usage message and exit with an error.
 *
 * @param error - the error message
 * @returns never returns
 */
const usage = (error: string): never => {
	process.stdout.write('Usage: node index.js <configfile>\n');
	process.stderr.write(`ERROR: ${error}\n`);
	process.exit(1);
};

/**
 * Parse the command line arguments.
 *
 * @returns the configuration filename
 */
export const parseArguments = (): string => {
	const args = process.argv.slice(2);

	if (args.length > 1) {
		usage('invalid number of arguments');
	}

	const [filename] = args;

	if (filename !== undefined) {
		if (!fs.existsSync(filename)) {
			usage(`configuration file "${filename}" does not exist`);
		}

		return filename;
	}

	return 'config.json';
};

/**
 * Returns a configuration object.
 *
 * @param filename - the configuration filename
 * @param encryptionKey - the encryption key
 * @returns the parsed configuration object
 */
export const configLoad = (filename = 'config.json', encryptionKey = ''): configType => {
	const result = jsonLoad(filename, encryptionKey);

	return configObject.parse(result);
};
