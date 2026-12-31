import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const { signup, push } = vi.hoisted(() => ({ signup: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/hooks/auth.hooks", () => ({
  useUserSignup: () => ({ mutate: signup, isPending: false }),
}));

import { SignupForm } from "@/components/form/SignupForm";

async function submit(name: string, picture?: File, password = "long-secret") {
  const user = userEvent.setup();
  render(<SignupForm />);
  await user.type(screen.getByLabelText("Name"), name);
  await user.type(screen.getByLabelText("Email"), "owner@example.com");
  await user.type(screen.getByLabelText("Password"), password);
  if (picture) {
    await user.upload(screen.getByLabelText("Profile Picture"), picture);
  }
  await user.click(screen.getByRole("button", { name: "Signup" }));
}

beforeEach(() => {
  signup.mockReset();
  push.mockReset();
});

it("sends the account with its picture, then opens the login page", async () => {
  const picture = new File(["cat"], "cat.png", { type: "image/png" });
  signup.mockImplementation((_data, { onSuccess }) => onSuccess());
  await submit("Sam", picture);
  await waitFor(() => expect(push).toHaveBeenCalledWith("/login"));
  expect(signup.mock.calls[0][0]).toMatchObject({
    name: "Sam",
    email: "owner@example.com",
    picture,
  });
});

it("works without a picture and stays on the page until it succeeds", async () => {
  await submit("Sam");
  await waitFor(() => expect(signup).toHaveBeenCalled());
  expect(signup.mock.calls[0][0].picture).toBeUndefined();
  expect(push).not.toHaveBeenCalled();
});

it("rejects a one-letter name", async () => {
  await submit("S");
  expect(await screen.findByText(/at least 2 character/)).toBeInTheDocument();
  expect(signup).not.toHaveBeenCalled();
});

it("rejects a password shorter than 8 characters", async () => {
  await submit("Sam", undefined, "7-chars");
  expect(await screen.findByText(/at least 8 character/)).toBeInTheDocument();
  expect(signup).not.toHaveBeenCalled();
});
