import { dev } from '$app/env';
import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';
import { sequence, type Handle, type HandleServerError } from '@sveltejs/kit/hooks';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { verifyAccess } from '#lib/server/access.ts';
import { getDb } from '#lib/server/db/index.ts';
import { readTheme } from '#lib/theme.ts';

/** Only the owner gets in (G3). Skipped in local development. */
const handleAccess: Handle = async ({ event, resolve }) => {
	if (dev) {
		event.locals.userEmail = 'dev@localhost';
		return resolve(event);
	}
	if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
		// Fail closed: a deployment without Access settings serves nothing.
		error(503, 'Cloudflare Access is not configured');
	}
	const result = await verifyAccess(event.request, {
		teamDomain: env.ACCESS_TEAM_DOMAIN,
		aud: env.ACCESS_AUD
	});
	if (!result.ok) error(403, 'Forbidden');
	event.locals.userEmail = result.email;
	return resolve(event);
};

const handleDb: Handle = ({ event, resolve }) => {
	event.locals.db = getDb(env.DB);
	return resolve(event);
};

const handlePage: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		const theme = readTheme(event.cookies.get('theme'));
		event.locals.theme = theme;
		return resolve(
			{ ...event, request },
			{
				transformPageChunk: ({ html }) =>
					html
						.replace('%paraglide.lang%', locale)
						.replace('%paraglide.dir%', getTextDirection(locale))
						.replace('%theme%', theme)
			}
		);
	});

export const handle: Handle = sequence(handleAccess, handleDb, handlePage);

export const handleError: HandleServerError = ({ error }) => {
	// Shows up in Workers logs (wrangler tail) and the dev console.
	console.error(error);
};
