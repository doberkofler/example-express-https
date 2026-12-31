import https from 'node:https';

import {makeExpressApp} from './app.js';
import {generateCertificate, loadCertificate} from './certificate.js';

import {type configType} from './config.js';

/**
 * Create an HTTPS server for the validated configuration.
 *
 * @param config - the server configuration
 * @returns an HTTPS server that has not started listening
 */
export const createHttpsServer = (config: configType): https.Server => {
	const app = makeExpressApp(config);
	const certificate = config.generateCentificate === true ? generateCertificate() : loadCertificate();

	return https.createServer(certificate, (req, res) => {
		app(req, res);
	});
};
