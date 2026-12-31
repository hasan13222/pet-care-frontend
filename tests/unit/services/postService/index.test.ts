// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { axiosSecure, revalidateTag } = vi.hoisted(() => ({
  axiosSecure: { post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
  revalidateTag: vi.fn(),
}));
vi.mock("@/lib/axiosInstance", () => ({ axiosSecure }));
vi.mock("next/cache", () => ({ revalidateTag }));
vi.mock("next/headers", () => ({
  cookies: () => ({ get: () => ({ value: "token" }) }),
}));

import {
  confirmPaymentPost,
  createPost,
  deletePost,
  getAllPosts,
  getUserPosts,
  interactPost,
  paymentPost,
  updatePost,
  type TPost,
} from "@/services/postService";

const post: TPost = { description: "<p>Hi</p>", type: "regular", category: "tip" };
const ok = { data: { success: true } };

beforeEach(() => {
  revalidateTag.mockReset();
  axiosSecure.post.mockReset().mockResolvedValue(ok);
  axiosSecure.patch.mockReset().mockResolvedValue(ok);
  axiosSecure.delete.mockReset().mockResolvedValue(ok);
});

describe("writes", () => {
  it("creates a post and refreshes my posts", async () => {
    await expect(createPost(post)).resolves.toEqual(ok.data);
    expect(axiosSecure.post).toHaveBeenCalledWith("/api/posts", post);
    expect(revalidateTag).toHaveBeenCalledWith("my-posts");
  });

  it("updates a post and refreshes my posts", async () => {
    await updatePost("p1", { description: "new" });
    expect(axiosSecure.patch).toHaveBeenCalledWith("/api/posts/p1", { description: "new" });
    expect(revalidateTag).toHaveBeenCalledWith("my-posts");
  });

  it("deletes a post and refreshes my posts", async () => {
    await deletePost("p1");
    expect(axiosSecure.delete).toHaveBeenCalledWith("/api/posts/p1");
    expect(revalidateTag).toHaveBeenCalledWith("my-posts");
  });

  it("sends interactions with their query and refreshes both post lists", async () => {
    const query = { upvoted: false };
    await interactPost("p1", post, query);
    expect(axiosSecure.patch).toHaveBeenCalledWith("/api/posts/p1/interact", post, {
      params: query,
    });
    expect(revalidateTag.mock.calls.flat()).toEqual(["my-posts", "user-posts"]);
  });

  it("starts a payment without refreshing anything yet", async () => {
    axiosSecure.patch.mockResolvedValue({ data: { data: { hasAccess: false } } });
    await paymentPost("p1");
    expect(axiosSecure.patch).toHaveBeenCalledWith("/api/posts/p1/payment");
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("refreshes both post lists when an earlier payment unlocks the post", async () => {
    axiosSecure.patch.mockResolvedValue({ data: { data: { hasAccess: true } } });
    await paymentPost("p1");
    expect(revalidateTag.mock.calls.flat()).toEqual(["my-posts", "user-posts"]);
  });

  it("confirms a payment and refreshes both post lists", async () => {
    await confirmPaymentPost("p1");
    expect(axiosSecure.patch).toHaveBeenCalledWith("/api/posts/p1/payment/confirm");
    expect(revalidateTag.mock.calls.flat()).toEqual(["my-posts", "user-posts"]);
  });

  it("rethrows errors and leaves the cache alone", async () => {
    axiosSecure.post.mockRejectedValue(new Error("offline"));
    await expect(createPost(post)).rejects.toThrow("offline");
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});

describe("reads", () => {
  it.each([
    ["getAllPosts", () => getAllPosts({ limit: 2 }), "http://api.test/api/posts"],
    ["getUserPosts", () => getUserPosts("u1"), "http://api.test/api/posts/u1"],
  ])("%s sends the access token", async (_name, call, url) => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ data: [] }));
    await expect(call()).resolves.toEqual({ data: [] });
    expect(fetch).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ headers: { Authorization: "Bearer token" } }),
    );
  });
});
