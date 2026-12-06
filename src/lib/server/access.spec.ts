import { describe, expect, it } from 'vitest';
import { SignJWT, generateKeyPair, type JWTVerifyGetKey } from 'jose';
import { normalizeTeamDomain, verifyAccess } from './access';

const config = { teamDomain: 'https://garden.cloudflareaccess.com', aud: 'aud-123' };

async function setup() {
	const { publicKey, privateKey } = await generateKeyPair('RS256');
	const keys: JWTVerifyGetKey = () => Promise.resolve(publicKey);
	const sign = (claims: { iss?: string; aud?: string; exp?: string }) =>
		new SignJWT({ email: 'owner@example.com' })
			.setProtectedHeader({ alg: 'RS256' })
			.setIssuer(claims.iss ?? config.teamDomain)
			.setAudience(claims.aud ?? config.aud)
			.setIssuedAt()
			.setExpirationTime(claims.exp ?? '1h')
			.sign(privateKey);
	return { keys, sign };
}

const req = (token?: string) =>
	new Request('https://app.example', {
		headers: token ? { 'cf-access-jwt-assertion': token } : {}
	});

describe('verifyAccess', () => {
	it('accepts a valid token and returns the email', async () => {
		const { keys, sign } = await setup();
		const result = await verifyAccess(req(await sign({})), config, keys);
		expect(result).toEqual({ ok: true, email: 'owner@example.com' });
	});

	it('refuses a request without a token', async () => {
		const { keys } = await setup();
		expect((await verifyAccess(req(), config, keys)).ok).toBe(false);
	});

	it('refuses a token for another Access application', async () => {
		const { keys, sign } = await setup();
		const result = await verifyAccess(req(await sign({ aud: 'other' })), config, keys);
		expect(result.ok).toBe(false);
	});

	it('refuses a token from another team', async () => {
		const { keys, sign } = await setup();
		const token = await sign({ iss: 'https://evil.cloudflareaccess.com' });
		expect((await verifyAccess(req(token), config, keys)).ok).toBe(false);
	});

	it('refuses an expired token', async () => {
		const { keys, sign } = await setup();
		const token = await sign({ exp: '-1m' });
		expect((await verifyAccess(req(token), config, keys)).ok).toBe(false);
	});
});

describe('normalizeTeamDomain', () => {
	it('adds https and drops trailing slashes', () => {
		expect(normalizeTeamDomain('garden.cloudflareaccess.com/')).toBe(
			'https://garden.cloudflareaccess.com'
		);
	});
});
