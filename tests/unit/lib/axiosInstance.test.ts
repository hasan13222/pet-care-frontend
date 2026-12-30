// @vitest-environment node
import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { beforeEach, expect, it, vi } from "vitest";
import { createCookieStore } from "../../helpers/cookies";

const { getNewAccessToken, jar } = vi.hoisted(() => ({
  getNewAccessToken: vi.fn(),
  jar: {} as { store: ReturnType<typeof createCookieStore> },
}));
vi.mock("@/services/authService", () => ({ getNewAccessToken }));
vi.mock("next/headers", () => ({ cookies: () => jar.store }));

import { axiosPublic, axiosSecure } from "@/lib/axiosInstance";

const reply = (config: InternalAxiosRequestConfig, status: number) => {
  const response = { data: {}, status, statusText: "", headers: {}, config };
  return status < 400
    ? Promise.resolve(response)
    : Promise.reject(new AxiosError("failed", undefined, config, null, response));
};
const adapter = vi.fn();

beforeEach(() => {
  jar.store = createCookieStore();
  getNewAccessToken.mockReset();
  adapter.mockReset();
  axiosSecure.defaults.adapter = adapter;
});

it("uses the configured API address", () => {
  expect(axiosPublic.defaults.baseURL).toBe("http://api.test");
  expect(axiosSecure.defaults.baseURL).toBe("http://api.test");
});

it("adds the access token to requests", async () => {
  jar.store.set("accessToken", "token");
  adapter.mockImplementation((config) => reply(config, 200));
  const { config } = await axiosSecure.get("/x");
  expect(config.headers.Authorization).toBe("Bearer token");
});

it("sends no Authorization header when logged out", async () => {
  adapter.mockImplementation((config) => reply(config, 200));
  const { config } = await axiosSecure.get("/x");
  expect(config.headers.Authorization).toBeUndefined();
});

it("does not refresh the token for errors other than 401", async () => {
  adapter.mockImplementation((config) => reply(config, 500));
  await expect(axiosSecure.get("/x")).rejects.toMatchObject({
    response: { status: 500 },
  });
  expect(getNewAccessToken).not.toHaveBeenCalled();
});

// Known bug: getNewAccessToken returns the token itself, but the interceptor
// reads `res.data.accessToken`. When fixed, this test starts to fail; change
// `it.fails` to `it`.
it.fails("refreshes the token and retries once after a 401", async () => {
  getNewAccessToken.mockResolvedValue("renewed");
  adapter
    .mockImplementationOnce((config) => reply(config, 401))
    .mockImplementationOnce((config) => reply(config, 200));

  await expect(axiosSecure.get("/x")).resolves.toMatchObject({ status: 200 });
  expect(jar.store.get("accessToken")?.value).toBe("renewed");
});
