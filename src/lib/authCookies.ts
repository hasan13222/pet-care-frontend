/** Options for the token cookies: scripts can never read them. */
export const authCookieOptions = () => ({
  httpOnly: true,
  // Development runs on plain http, where some browsers drop secure cookies.
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
});
