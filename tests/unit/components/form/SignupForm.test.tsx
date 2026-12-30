import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { beforeEach, expect, it, vi } from "vitest";

const signup = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/auth.hooks", () => ({
  useUserSignup: () => ({
    mutate: signup,
    isError: false,
    isPending: false,
    isSuccess: false,
    error: null,
  }),
}));

import { SignupForm } from "@/components/form/SignupForm";

async function submit(name: string) {
  const user = userEvent.setup();
  render(<SignupForm />);
  await user.type(screen.getByLabelText("Name"), name);
  await user.type(screen.getByLabelText("Email"), "owner@example.com");
  await user.type(screen.getByLabelText("Password"), "secret");
  await user.click(screen.getByRole("button", { name: "Signup" }));
}

beforeEach(() => {
  signup.mockReset();
});

it("adds the uploaded picture's URL to the new account", async () => {
  vi.spyOn(axios, "post").mockResolvedValue({
    data: { data: { display_url: "https://i.ibb.co/cat.png" } },
  });
  await submit("Sam");
  await waitFor(() =>
    expect(signup).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Sam",
        email: "owner@example.com",
        profile_picture: "https://i.ibb.co/cat.png",
      }),
    ),
  );
});

it("still signs up when the picture upload fails", async () => {
  vi.spyOn(axios, "post").mockRejectedValue(new Error("upload failed"));
  await submit("Sam");
  await waitFor(() =>
    expect(signup).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Sam", profile_picture: "" }),
    ),
  );
});

it("rejects a one-letter name before uploading anything", async () => {
  const upload = vi.spyOn(axios, "post");
  await submit("S");
  expect(await screen.findByText(/at least 2 character/)).toBeInTheDocument();
  expect(upload).not.toHaveBeenCalled();
  expect(signup).not.toHaveBeenCalled();
});
