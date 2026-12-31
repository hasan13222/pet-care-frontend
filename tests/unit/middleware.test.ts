// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeJwt } from "../helpers/jwt.mjs";

const getNewAccessToken = vi.hoisted(() => vi.fn());
vi.mock("@/services/authService", () => ({ getNewAccessToken }));

import { config, middleware } from "@/middleware";

const visit = (accessToken?: string) =>
  middleware(
    new NextRequest("http://localhost/profile", {
      headers: accessToken ? { cookie: `accessToken=${accessToken}` } : {},
    }),
  );

beforeEach(() => {
  getNewAccessToken.mockReset();
});

it("redirects logged-out users to /login", async () => {
  const response = await visit();
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe("http://localhost/login");
});

it("lets users with a valid token through without renewing it", async () => {
  const response = await visit(fakeJwt());
  expect(response.headers.get("x-middleware-next")).toBe("1");
  expect(getNewAccessToken).not.toHaveBeenCalled();
});

describe("with an expired access token", () => {
  const expired = fakeJwt({ expiresIn: -60 });

  it("gives the renewed token to both the page and the browser", async () => {
    const renewed = fakeJwt();
    getNewAccessToken.mockResolvedValue(renewed);

    const response = await visit(expired);

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-middleware-request-cookie")).toBe(
      `accessToken=${renewed}`,
    );
    expect(response.cookies.get("accessToken")).toMatchObject({
      value: renewed,
      httpOnly: true,
    });
  });

  it.each([
    ["has expired", () => getNewAccessToken.mockResolvedValue(null)],
    ["is refused", () => getNewAccessToken.mockRejectedValue(new Error("revoked"))],
  ])("redirects to /login when the refresh token %s", async (_name, arrange) => {
    arrange();
    const response = await visit(expired);
    expect(response.headers.get("location")).toBe("http://localhost/login");
  });
});

it("covers every page that needs a login", () => {
  expect(config.matcher).toEqual([
    "/",
    "/profile/:path*",
    "/explore",
    "/followers/:path*",
    "/following/:path*",
    "/change-password",
  ]);
});
