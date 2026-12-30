// @vitest-environment node
import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";

const getCurrentUser = vi.hoisted(() => vi.fn());
vi.mock("@/services/authService", () => ({ getCurrentUser }));

import { config, middleware } from "@/middleware";

const request = new NextRequest("http://localhost/profile");

it("redirects logged-out users to /login", async () => {
  getCurrentUser.mockResolvedValue(null);
  const response = await middleware(request);
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe("http://localhost/login");
});

it("lets logged-in users through", async () => {
  getCurrentUser.mockResolvedValue({ email: "owner@example.com" });
  const response = await middleware(request);
  expect(response.headers.get("location")).toBeNull();
  expect(response.headers.get("x-middleware-next")).toBe("1");
});

it("covers the home and profile pages", () => {
  expect(config.matcher).toEqual(["/profile/:path*", "/"]);
});
