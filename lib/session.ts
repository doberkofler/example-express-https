import {z} from 'zod';

import {type Request} from 'express';

const sessionUser = z.object({
	username: z.string().min(1),
});

/**
 * Read the signed-in username from the request session.
 *
 * @param req - the express request
 * @returns the username, or undefined when not signed in
 */
export const sessionGetUsername = (req: Request): string | undefined => {
	const parsed = sessionUser.safeParse(req.session);

	return parsed.success ? parsed.data.username : undefined;
};

/**
 * Store the signed-in username in the request session.
 *
 * @param req - the express request
 * @param username - the authenticated username
 */
export const sessionSetUsername = (req: Request, username: string): void => {
	Object.assign(req.session, {username});
};
