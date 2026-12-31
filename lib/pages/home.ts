import {renderHtmlPage} from '../html.js';
import {sessionGetUsername} from '../session.js';

import {type Request, type Response} from 'express';

/**
 * Render the signed-in home page.
 *
 * @param req - the express request
 * @param res - the express response
 */
export const pageHome = (req: Request, res: Response): void => {
	renderHtmlPage(res, `<h1>Welcome ${sessionGetUsername(req) ?? ''}</h1>`, {title: 'Home'});
};
