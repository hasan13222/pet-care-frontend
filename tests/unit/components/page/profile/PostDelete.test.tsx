import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const { deletePost } = vi.hoisted(() => ({ deletePost: vi.fn() }));
vi.mock("@/hooks/post.hooks", () => ({
  useDeletePost: () => ({ mutate: deletePost, isPending: false }),
}));

import PostDelete from "@/components/page/profile/PostDelete";

beforeEach(async () => {
  deletePost.mockReset();
  render(<PostDelete postId="p1" />);
  await userEvent.click(screen.getByRole("button", { name: "Delete post" }));
});

it("does not delete the post before it is confirmed", async () => {
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(deletePost).not.toHaveBeenCalled();
});

it("deletes the post and closes once that worked", async () => {
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(deletePost).toHaveBeenCalledWith("p1", expect.anything());
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  deletePost.mock.calls[0][1].onSuccess();
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
});
