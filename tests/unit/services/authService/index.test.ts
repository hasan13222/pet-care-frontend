// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiError } from "../../../helpers/apiError";
import { createCookieStore } from "../../../helpers/cookies";
import { fakeJwt } from "../../../helpers/jwt.mjs";

const { axiosPublic, axiosSecure, jar } = vi.hoisted(() => ({
  axiosPublic: Object.assign(vi.fn(), { post: vi.fn(), put: vi.fn() }),
  axiosSecure: { post: vi.fn() },
  jar: {} as { store: ReturnType<typeof createCookieStore> },
}));
vi.mock("@/lib/axiosInstance", () => ({ axiosPublic, axiosSecure }));
vi.mock("next/headers", () => ({ cookies: () => jar.store }));

import {
  changeUserPassword,
  forgetUserPassword,
  getCurrentUser,
  getNewAccessToken,
  loginUser,
  logout,
  resetUserPassword,
  signupUser,
} from "@/services/authService";

const credentials = { email: "owner@example.com", password: "secret" };

beforeEach(() => {
  jar.store = createCookieStore();
  axiosPublic.mockReset();
  axiosPublic.post.mockReset();
  axiosPublic.put.mockReset().mockResolvedValue({ data: {} });
  axiosSecure.post.mockReset();
});

describe("loginUser", () => {
  it("stores both tokens on success", async () => {
    const response = { success: true, token: "access", refreshToken: "refresh" };
    axiosPublic.post.mockResolvedValue({ data: response });

    await expect(loginUser(credentials)).resolves.toEqual(response);

    expect(axiosPublic.post).toHaveBeenCalledWith("/api/auth/login", credentials);
    expect(jar.store.get("accessToken")?.value).toBe("access");
    expect(jar.store.get("refreshToken")?.value).toBe("refresh");
  });

  it.each([
    ["production", true],
    ["development", false],
  ])("hides the tokens from scripts, and in %s sets secure to %s", async (env, secure) => {
    vi.stubEnv("NODE_ENV", env as "production");
    axiosPublic.post.mockResolvedValue({
      data: { success: true, token: "access", refreshToken: "refresh" },
    });

    await loginUser(credentials);
    vi.unstubAllEnvs();

    for (const name of ["accessToken", "refreshToken"]) {
      expect(jar.store.optionsOf(name)).toMatchObject({ httpOnly: true, secure });
    }
  });

  it("stores nothing when the API reports failure", async () => {
    axiosPublic.post.mockResolvedValue({ data: { success: false } });

    await loginUser(credentials);

    expect(jar.store.get("accessToken")).toBeUndefined();
    expect(jar.store.get("refreshToken")).toBeUndefined();
  });

  // Next.js hides the message of a thrown error, so it has to be a value.
  it("returns the server's message", async () => {
    axiosPublic.post.mockRejectedValue(apiError(400, { message: "Password not matched" }));
    await expect(loginUser(credentials)).resolves.toEqual({
      success: false,
      message: "Password not matched",
    });
  });
});

describe("getCurrentUser", () => {
  it("returns null when logged out", async () => {
    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("decodes a valid token without refreshing it", async () => {
    jar.store.set("accessToken", fakeJwt({ email: "owner@example.com" }));

    await expect(getCurrentUser()).resolves.toMatchObject({
      email: "owner@example.com",
    });
    expect(axiosPublic).not.toHaveBeenCalled();
  });

  it("does not log the token", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    jar.store.set("accessToken", fakeJwt());

    await getCurrentUser();

    expect(log).not.toHaveBeenCalled();
  });

  it("replaces an expired access token", async () => {
    const renewed = fakeJwt({ email: "renewed@example.com" });
    jar.store.set("accessToken", fakeJwt({ expiresIn: -60 }));
    jar.store.set("refreshToken", fakeJwt());
    axiosPublic.mockResolvedValue({ data: { data: { token: renewed } } });

    await expect(getCurrentUser()).resolves.toMatchObject({
      email: "renewed@example.com",
    });
    expect(jar.store.get("accessToken")?.value).toBe(renewed);
    expect(jar.store.optionsOf("accessToken")).toMatchObject({ httpOnly: true });
  });

  it("returns null when both tokens have expired", async () => {
    jar.store.set("accessToken", fakeJwt({ expiresIn: -60 }));
    jar.store.set("refreshToken", fakeJwt({ expiresIn: -60 }));

    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("returns null when the access token has expired and there is no refresh token", async () => {
    jar.store.set("accessToken", fakeJwt({ expiresIn: -60 }));

    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("returns null when the API refuses to renew the token", async () => {
    jar.store.set("accessToken", fakeJwt({ expiresIn: -60 }));
    jar.store.set("refreshToken", fakeJwt());
    axiosPublic.mockRejectedValue(new Error("revoked"));

    await expect(getCurrentUser()).resolves.toBeNull();
  });
});

describe("getNewAccessToken", () => {
  it("sends the refresh token as a cookie", async () => {
    const refreshToken = fakeJwt();
    jar.store.set("refreshToken", refreshToken);
    axiosPublic.mockResolvedValue({ data: { data: { token: "new" } } });

    await expect(getNewAccessToken()).resolves.toBe("new");
    expect(axiosPublic).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/api/auth/refresh-token",
        method: "POST",
        headers: { cookie: `refreshToken=${refreshToken}` },
      }),
    );
  });

  it("does not call the API with an expired refresh token", async () => {
    jar.store.set("refreshToken", fakeJwt({ expiresIn: -60 }));

    await expect(getNewAccessToken()).resolves.toBeNull();
    expect(axiosPublic).not.toHaveBeenCalled();
  });

  it("returns null when there is no refresh token", async () => {
    await expect(getNewAccessToken()).resolves.toBeNull();
    expect(axiosPublic).not.toHaveBeenCalled();
  });

  it("throws when the API refuses to renew the token", async () => {
    jar.store.set("refreshToken", fakeJwt());
    axiosPublic.mockRejectedValue(new Error("revoked"));
    await expect(getNewAccessToken()).rejects.toThrow(
      "Failed to get new access token",
    );
  });
});

describe("signupUser", () => {
  const account = { name: "Sam", ...credentials };
  const picture = new FormData();
  picture.append("image", new File(["cat"], "cat.png", { type: "image/png" }));
  const headers = { Authorization: "Bearer new" };

  const answer = (responses: Record<string, unknown>) =>
    axiosPublic.post.mockImplementation(async (url: string) => {
      const response = responses[url];
      if (response instanceof Error) throw response;
      return { data: response };
    });

  it("posts without authentication", async () => {
    answer({ "/api/auth/signup": { success: true } });
    await expect(signupUser(account)).resolves.toEqual({ success: true, pictureFailed: false });
    expect(axiosPublic.post.mock.calls).toEqual([["/api/auth/signup", account]]);
  });

  it("uploads the picture as the new user, without starting a session", async () => {
    answer({
      "/api/auth/signup": { success: true },
      "/api/auth/login": { token: "new" },
      "/api/uploads": { data: { url: "https://i.ibb.co/cat.png" } },
    });
    await expect(signupUser(account, picture)).resolves.toMatchObject({ pictureFailed: false });
    expect(axiosPublic.post).toHaveBeenCalledWith("/api/uploads", Buffer.from("cat"), {
      headers: { ...headers, "Content-Type": "image/png" },
    });
    expect(axiosPublic.put).toHaveBeenCalledWith(
      "/api/users/me",
      { profile_picture: "https://i.ibb.co/cat.png" },
      { headers },
    );
    expect(jar.store.get("accessToken")).toBeUndefined();
  });

  it("keeps the account when the picture upload fails", async () => {
    answer({
      "/api/auth/signup": { success: true },
      "/api/auth/login": { token: "new" },
      "/api/uploads": new Error("offline"),
    });
    await expect(signupUser(account, picture)).resolves.toEqual({
      success: true,
      pictureFailed: true,
    });
  });

  it("uploads nothing when the account is refused", async () => {
    answer({ "/api/auth/signup": apiError(409, { message: "This email is already in use" }) });
    await expect(signupUser(account, picture)).resolves.toEqual({
      success: false,
      message: "This email is already in use",
    });
    expect(axiosPublic.post).toHaveBeenCalledTimes(1);
  });
});

describe("changeUserPassword", () => {
  const payload = { oldPassword: "old1", newPassword: "new-secret" };

  beforeEach(() => {
    jar.store.set("accessToken", "old");
    jar.store.set("refreshToken", "old");
  });

  it("continues the session with the new tokens", async () => {
    axiosSecure.post.mockResolvedValue({
      data: { success: true, token: "access", refreshToken: "refresh" },
    });
    await expect(changeUserPassword(payload)).resolves.toMatchObject({ success: true });
    expect(axiosSecure.post).toHaveBeenCalledWith("/api/auth/change-password", payload);
    expect(jar.store.get("accessToken")?.value).toBe("access");
    expect(jar.store.get("refreshToken")?.value).toBe("refresh");
    expect(jar.store.optionsOf("refreshToken")).toMatchObject({ httpOnly: true });
  });

  it("does not send the tokens to the browser", async () => {
    axiosSecure.post.mockResolvedValue({
      data: { success: true, token: "access", refreshToken: "refresh" },
    });
    expect(JSON.stringify(await changeUserPassword(payload))).not.toMatch(/access|refresh/);
  });

  it("keeps the tokens when the password is refused", async () => {
    axiosSecure.post.mockRejectedValue(apiError(400, { message: "Old Password not matched" }));
    await expect(changeUserPassword(payload)).resolves.toMatchObject({ success: false });
    expect(jar.store.get("accessToken")?.value).toBe("old");
  });
});

// Someone who forgot their password has no session to authenticate with.
it("resets a password without a session", async () => {
  axiosPublic.post.mockResolvedValue({ data: { success: true } });
  const payload = { token: "from-email", newPassword: "new1" };

  await forgetUserPassword({ email: "a@example.com" });
  await resetUserPassword(payload);

  expect(axiosPublic.post.mock.calls).toEqual([
    ["/api/auth/forget-password", { email: "a@example.com" }],
    ["/api/auth/reset-password", payload],
  ]);
});

it("logout removes both tokens", async () => {
  jar.store.set("accessToken", "a");
  jar.store.set("refreshToken", "r");
  await logout();
  expect(jar.store.get("accessToken")).toBeUndefined();
  expect(jar.store.get("refreshToken")).toBeUndefined();
});
