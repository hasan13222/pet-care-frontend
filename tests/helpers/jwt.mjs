const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

/**
 * Unsigned token for tests; the frontend only decodes tokens.
 * @param {{ expiresIn?: number, [claim: string]: unknown }} [options]
 */
export function fakeJwt({ expiresIn = 3600, ...claims } = {}) {
  const now = Math.floor(Date.now() / 1000);
  return [
    encode({ alg: "none", typ: "JWT" }),
    encode({ iat: now, exp: now + expiresIn, ...claims }),
    "signature",
  ].join(".");
}
