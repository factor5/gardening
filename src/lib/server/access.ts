/**
 * Cloudflare Access check (G3, Q1/Q9).
 *
 * Cloudflare Access sits in front of the app and handles the login. The app
 * still verifies the token Access adds to each request, so a URL that is not
 * behind Access (a misconfiguration) refuses requests instead of serving data.
 */
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

export interface AccessConfig {
	/** e.g. "https://<team>.cloudflareaccess.com" */
	teamDomain: string;
	/** AUD tag of the Access application. */
	aud: string;
}

export type AccessResult = { ok: true; email: string } | { ok: false; reason: string };

const keySets = new Map<string, JWTVerifyGetKey>();

function remoteKeys(teamDomain: string): JWTVerifyGetKey {
	let keys = keySets.get(teamDomain);
	if (!keys) {
		keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', teamDomain));
		keySets.set(teamDomain, keys);
	}
	return keys;
}

export function normalizeTeamDomain(value: string): string {
	const v = value.trim().replace(/\/+$/, '');
	return v.startsWith('https://') ? v : `https://${v}`;
}

export async function verifyAccess(
	request: Request,
	config: AccessConfig,
	keys?: JWTVerifyGetKey
): Promise<AccessResult> {
	const token = request.headers.get('cf-access-jwt-assertion');
	if (!token) return { ok: false, reason: 'missing Access token' };

	const issuer = normalizeTeamDomain(config.teamDomain);
	try {
		const { payload } = await jwtVerify(token, keys ?? remoteKeys(issuer), {
			issuer,
			audience: config.aud
		});
		const email = typeof payload.email === 'string' ? payload.email : '';
		return { ok: true, email };
	} catch {
		return { ok: false, reason: 'invalid Access token' };
	}
}
