import {once} from 'node:events';

import {describe, expect, it} from 'vitest';

import {createHttpsServer} from '../lib/server.js';

describe('createHttpsServer', () => {
	it('creates a listenable HTTPS server for the configured users', async () => {
		const server = createHttpsServer({
			port: 443,
			generateCentificate: true,
			users: [{username: 'admin', password: 'secret'}],
		});
		server.listen(0, '127.0.0.1');
		await once(server, 'listening');

		try {
			expect(server.listening).toBe(true);
			expect(server.address()).not.toBeNull();
		} finally {
			server.close();
			await once(server, 'close');
		}
	});
});
