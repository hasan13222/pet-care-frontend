// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { apiError } from "../../../helpers/apiError";

const axiosSecure = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), patch: vi.fn() }));
const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/axiosInstance", () => ({ axiosSecure }));

import {
  followUser,
  getAllUsers,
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
  expect(revalidatePath).toHaveBeenCalledWith("/profile");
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

it("lists users and followers as the logged-in user", async () => {
  await expect(getAllUsers()).resolves.toEqual(ok.data);
  await expect(getUserFollowers("u1")).resolves.toEqual(ok.data);
  expect(axiosSecure.get.mock.calls).toEqual([
    ["/api/users"],
    ["/api/users/followers/u1"],
  ]);
});

it("has no followers for a user that does not exist", async () => {
  await expect(getUserFollowers(undefined)).resolves.toEqual({ data: [] });
  expect(axiosSecure.get).not.toHaveBeenCalled();
});

it("rethrows request errors", async () => {
  axiosSecure.get.mockRejectedValue(new Error("offline"));
  await expect(getCurrentUserProfile()).rejects.toThrow("offline");
});

it.each([
  ["updateProfile", () => updateProfile({})],
  ["followUser", () => followUser("me", { following: "me" })],
  ["unfollowUser", () => unfollowUser("me", { following: "me" })],
])("%s returns the server's message", async (_name, call) => {
  const error = apiError(400, { message: "You can not follow yourself" });
  axiosSecure.put.mockRejectedValue(error);
  axiosSecure.patch.mockRejectedValue(error);
  await expect(call()).resolves.toEqual({
    success: false,
    message: "You can not follow yourself",
  });
});
