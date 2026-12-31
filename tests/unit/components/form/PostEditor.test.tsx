import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const { createPost, toast } = vi.hoisted(() => ({ createPost: vi.fn(), toast: vi.fn() }));
vi.mock("next/dynamic", () => ({
  default: () =>
    function Editor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
      return <textarea aria-label="Text" value={value} onChange={(e) => onChange(e.target.value)} />;
    },
}));
vi.mock("@/hooks/use-toast", () => ({ toast }));
vi.mock("@/hooks/post.hooks", () => ({
  useCreatePost: () => ({ mutate: createPost, isPending: false }),
}));

import PostEditor from "@/components/form/PostEditor";

const post = () => userEvent.click(screen.getByRole("button", { name: "Post" }));

beforeEach(() => {
  createPost.mockReset();
  toast.mockReset();
  render(<PostEditor />);
});

it("posts a story when no category was chosen", async () => {
  await userEvent.type(screen.getByLabelText("Text"), "Hello");
  await post();
  expect(createPost.mock.calls[0][0]).toEqual({
    description: "Hello",
    type: "regular",
    category: "story",
    images: [],
  });
});

it("keeps the text until the post is saved", async () => {
  await userEvent.type(screen.getByLabelText("Text"), "Hello");
  await post();
  expect(screen.getByLabelText("Text")).toHaveValue("Hello");
});

it("refuses an empty post", async () => {
  await post();
  expect(toast).toHaveBeenCalledWith({ title: "Post can not be empty" });
  expect(createPost).not.toHaveBeenCalled();
});
