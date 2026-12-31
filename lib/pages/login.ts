import {renderHtmlPage} from '../html.js';

import {type Request, type Response} from 'express';

export type loginOptionsType = {
	message?: string;
};

/**
 * Render the login page.
 *
 * @param _req - the express request
 * @param res - the express response
 * @param options - optional page message
 */
export const pageLogin = (_req: Request, res: Response, options?: loginOptionsType): void => {
	const message = options?.message !== undefined && options.message.length > 0 ? [`<h4>${options.message}</h4>`] : [];
	const body = [
		...message,
		'<form action="/login" method="POST">',
		'Username: <input name="username" type="text" required placeholder="Username" />',
		'<br>',
		'Password: <input name="password" type="password" required placeholder="Password" />',
		'<br>',
		'<button type="Submit">Login</button>',
		'<br>',
		'</form>',
	];

	renderHtmlPage(res, body, {title: 'Login'});
};
