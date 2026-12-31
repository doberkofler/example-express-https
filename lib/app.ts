import compression from 'compression';
import cookieParser from 'cookie-parser';
import createDebug from 'debug';
import express from 'express';
import session from 'express-session';
import {z} from 'zod';

import {pageHome} from './pages/home.js';
import {pageLogin} from './pages/login.js';
import {sessionGetUsername, sessionSetUsername} from './session.js';

import {type configType} from './config.js';

const debug = createDebug('example-express-https:app');

const loginBody = z.object({
	username: z.string().min(1),
	password: z.string().min(1),
});

/**
 * Redirect anonymous requests to the login page.
 *
 * @param req - the express request
 * @param res - the express response
 * @param next - the next middleware
 */
const isSignedIn = (req: express.Request, res: express.Response, next: express.NextFunction): void => {
	const username = sessionGetUsername(req);
	debug(`isSignedIn: username="${username ?? ''}"`);

	if (username !== undefined) {
		next();
	} else {
		res.redirect('/login');
	}
};

/**
 * Create the express application for the configured users.
 *
 * @param config - the validated server configuration
 * @returns the configured express application
 */
export const makeExpressApp = (config: configType): express.Express => {
	debug('makeExpressApp');

	const app = express();

	app.use(compression());

	app.use(express.json());
	app.use(express.urlencoded({extended: true}));

	app.use(cookieParser());

	app.use(
		session({
			secret: 'Your secret key',
			resave: false,
			saveUninitialized: false,
			cookie: {
				// secure: true,
			},
		}),
	);

	app.get('/', isSignedIn, (req, res) => {
		pageHome(req, res);
	});

	app.get('/login', (req, res) => {
		debug('/login');
		pageLogin(req, res);
	});
	app.post('/login', (req, res) => {
		const body: unknown = req.body;
		const parsed = loginBody.safeParse(body);

		if (parsed.success) {
			const user = config.users.find((e) => e.username === parsed.data.username && e.password === parsed.data.password);
			if (user) {
				sessionSetUsername(req, user.username);
				debug(`User "${user.username}" logged in`);
				res.redirect('/');
				return;
			}
		}

		pageLogin(req, res, {message: 'Invalid credentials!'});
	});

	app.get('/logout', (req, res) => {
		const username = sessionGetUsername(req);
		if (username !== undefined) {
			req.session.destroy(() => {
				debug(`User "${username}" logged out`);
			});
		}
		res.redirect('/login');
	});

	return app;
};
