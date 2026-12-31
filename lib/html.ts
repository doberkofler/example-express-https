import {type Response} from 'express';

export type optionsType = {
	title?: string;
};

/**
 * Render a minimal HTML document.
 *
 * @param res - the express response
 * @param body - the body markup
 * @param options - page options
 */
export const renderHtmlPage = (res: Response, body: string | string[], options: optionsType): void => {
	const title = typeof options.title === 'string' && options.title.length > 0 ? `<title>${options.title}</title>` : '';
	const content = Array.isArray(body) ? body.join('') : body;

	res.setHeader('Content-Type', 'text/html');
	res.write(
		`<!DOCTYPE html><html><head>${title}<meta name="viewport" content="width=device-width, height=device-height, initial-scale=1.0, minimum-scale=1.0"></head><body>${content}</body></html>`,
	);
	res.end();
};
