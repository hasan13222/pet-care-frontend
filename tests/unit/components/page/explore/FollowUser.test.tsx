import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ follow: vi.fn(), unfollow: vi.fn(), profile: vi.fn() }));
vi.mock("@/hooks/user.hooks", () => ({
  useGetMyProfile: () => ({ data: mocks.profile() }),
  useFollowUser: () => ({ mutate: mocks.follow, isPending: false }),
  useUnFollowUser: () => ({ mutate: mocks.unfollow, isPending: false }),
}));

import FollowUser from "@/components/page/explore/FollowUser";

const show = (following?: { _id: string }[]) => {
  mocks.profile.mockReturnValue(following && { data: { _id: "me", following } });
  render(<FollowUser userId="u1" userName="Sam" />);
};

beforeEach(() => Object.values(mocks).forEach((mock) => mock.mockReset()));

it("follows a user", async () => {
  show([]);
  await userEvent.click(screen.getByRole("button", { name: "Follow Sam" }));
  expect(mocks.follow).toHaveBeenCalledWith({ following: "u1" });
  expect(mocks.unfollow).not.toHaveBeenCalled();
});

it("unfollows a user who is already followed", async () => {
  show([{ _id: "u1" }]);
  await userEvent.click(screen.getByRole("button", { name: "Unfollow Sam" }));
  expect(mocks.unfollow).toHaveBeenCalledWith({ following: "u1" });
  expect(mocks.follow).not.toHaveBeenCalled();
});

it("stays hidden until the profile has loaded", () => {
  show();
  expect(screen.getByText("Follow")).toHaveClass("invisible");
});
