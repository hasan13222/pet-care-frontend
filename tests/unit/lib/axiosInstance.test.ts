// @vitest-environment node
import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

describe("after a 401", () => {
  const failOnce = () =>
    adapter
      .mockImplementationOnce((config) => reply(config, 401))
      .mockImplementation((config) => reply(config, 200));

  beforeEach(() => jar.store.set("accessToken", "old"));

  it("refreshes the token and retries", async () => {
    getNewAccessToken.mockResolvedValue("renewed");
    failOnce();

    const { config } = await axiosSecure.get("/x");

    expect(config.headers.Authorization).toBe("Bearer renewed");
    expect(jar.store.get("accessToken")?.value).toBe("renewed");
    expect(jar.store.optionsOf("accessToken")).toMatchObject({ httpOnly: true });
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  // Next.js throws when a server component sets a cookie while rendering.
  it("still retries with the new token where cookies are read-only", async () => {
    getNewAccessToken.mockResolvedValue("renewed");
    vi.spyOn(jar.store, "set").mockImplementation(() => {
      throw new Error("Cookies can only be modified in a Server Action");
    });
    failOnce();

    const { config } = await axiosSecure.get("/x");

    expect(config.headers.Authorization).toBe("Bearer renewed");
  });

  it("retries only once", async () => {
    getNewAccessToken.mockResolvedValue("renewed");
    adapter.mockImplementation((config) => reply(config, 401));

    await expect(axiosSecure.get("/x")).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["has expired", () => getNewAccessToken.mockResolvedValue(null)],
    ["is refused", () => getNewAccessToken.mockRejectedValue(new Error("revoked"))],
  ])("reports the 401 when the refresh token %s", async (_name, arrange) => {
    arrange();
    adapter.mockImplementation((config) => reply(config, 401));

    await expect(axiosSecure.get("/x")).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(jar.store.get("accessToken")?.value).toBe("old");
  });
});
