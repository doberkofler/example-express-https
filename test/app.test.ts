import request from 'supertest';
import {describe, expect, it} from 'vitest';

import {makeExpressApp} from '../lib/app.js';

import {type configType} from '../lib/config.js';

const testConfig: configType = {
	port: 443,
	generateCentificate: false,
	users: [{username: 'admin', password: 'secret'}],
};

describe('makeExpressApp', () => {
	it('redirects anonymous visitors from the home page to login', async () => {
		const app = makeExpressApp(testConfig);
		const response = await request(app).get('/').expect(302);

		expect(response.headers['location']).toBe('/login');
	});

	it('renders the login form', async () => {
		const app = makeExpressApp(testConfig);
		const response = await request(app).get('/login').expect(200);

		expect(response.headers['content-type']).toContain('text/html');
		expect(response.text).toContain('<title>Login</title>');
		expect(response.text).toContain('<form action="/login" method="POST">');
	});

	it('logs in with valid credentials and shows the home page', async () => {
		const app = makeExpressApp(testConfig);
		const agent = request.agent(app);

		const login = await agent.post('/login').type('form').send({username: 'admin', password: 'secret'}).expect(302);
		expect(login.headers['location']).toBe('/');

		const home = await agent.get('/').expect(200);
		expect(home.text).toContain('<h1>Welcome admin</h1>');
	});

	it('rejects invalid credentials', async () => {
		const app = makeExpressApp(testConfig);
		const response = await request(app).post('/login').type('form').send({username: 'admin', password: 'wrong'}).expect(200);

		expect(response.text).toContain('<h4>Invalid credentials!</h4>');
	});

	it('rejects incomplete credentials', async () => {
		const app = makeExpressApp(testConfig);
		const response = await request(app).post('/login').type('form').send({username: 'admin'}).expect(200);

		expect(response.text).toContain('<h4>Invalid credentials!</h4>');
	});

	it('accepts JSON login bodies', async () => {
		const app = makeExpressApp(testConfig);
		const response = await request(app).post('/login').send({username: 'admin', password: 'secret'}).expect(302);

		expect(response.headers['location']).toBe('/');
	});

	it('logs out and clears the session', async () => {
		const app = makeExpressApp(testConfig);
		const agent = request.agent(app);

		await agent.post('/login').type('form').send({username: 'admin', password: 'secret'}).expect(302);
		const logout = await agent.get('/logout').expect(302);
		expect(logout.headers['location']).toBe('/login');

		const home = await agent.get('/').expect(302);
		expect(home.headers['location']).toBe('/login');
	});

	it('redirects anonymous logout requests to login', async () => {
		const app = makeExpressApp(testConfig);
		const response = await request(app).get('/logout').expect(302);

		expect(response.headers['location']).toBe('/login');
	});
});
