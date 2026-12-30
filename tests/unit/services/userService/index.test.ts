// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";

const axiosSecure = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), patch: vi.fn() }));
vi.mock("@/lib/axiosInstance", () => ({ axiosSecure }));

import {
  followUser,
  getCurrentUserProfile,
  getUserFollowers,
  unfollowUser,
  updateProfile,
} from "@/services/userService";

const ok = { data: { success: true } };

beforeEach(() => {
  axiosSecure.get.mockReset().mockResolvedValue(ok);
  axiosSecure.put.mockReset().mockResolvedValue(ok);
  axiosSecure.patch.mockReset().mockResolvedValue(ok);
});

it("reads and updates the current user's profile", async () => {
  await expect(getCurrentUserProfile()).resolves.toEqual(ok.data);
  await updateProfile({ name: "Sam" });
  expect(axiosSecure.get).toHaveBeenCalledWith("/api/users/me");
  expect(axiosSecure.put).toHaveBeenCalledWith("/api/users/me", { name: "Sam" });
});

it.each([
  ["follow", followUser],
  ["unfollow", unfollowUser],
])("%s sends the target user", async (action, call) => {
  await call("me", { following: "u2" });
  expect(axiosSecure.patch).toHaveBeenCalledWith(`/api/users/me/${action}`, {
    following: "u2",
  });
});

it("fetches followers without caching", async () => {
  vi.mocked(fetch).mockResolvedValue(Response.json({ data: [] }));
  await expect(getUserFollowers("u1")).resolves.toEqual({ data: [] });
  expect(fetch).toHaveBeenCalledWith("http://api.test/api/users/followers/u1", {
    cache: "no-cache",
  });
});

it("rethrows request errors", async () => {
  axiosSecure.get.mockRejectedValue(new Error("offline"));
  await expect(getCurrentUserProfile()).rejects.toThrow("offline");
});
