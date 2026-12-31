import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const { change, reset } = vi.hoisted(() => ({ change: vi.fn(), reset: vi.fn() }));
vi.mock("@/hooks/auth.hooks", () => ({
  useUserChangePassword: () => ({ mutate: change, isPending: false }),
  useUserResetPassword: () => ({ mutate: reset, isPending: false }),
}));

import { ChangePasswordForm } from "@/components/form/ChangePassword";
import { ResetPasswordForm } from "@/components/form/ResetPassword";

beforeEach(() => {
  change.mockReset();
  reset.mockReset();
});

it("needs a new password of 8 characters, whatever the old one was", async () => {
  render(<ChangePasswordForm />);
  await userEvent.type(screen.getByLabelText("Old Password"), "abc");
  const newPassword = screen.getByLabelText("New Password");
  const submit = screen.getByRole("button");

  await userEvent.type(newPassword, "7-chars");
  await userEvent.click(submit);
  expect(await screen.findByText(/at least 8 character/)).toBeInTheDocument();
  expect(change).not.toHaveBeenCalled();

  await userEvent.type(newPassword, "!");
  await userEvent.click(submit);
  await waitFor(() =>
    expect(change).toHaveBeenCalledWith({ oldPassword: "abc", newPassword: "7-chars!" }),
  );
});

it("needs 8 characters to reset a password", async () => {
  render(<ResetPasswordForm token="from-email" />);
  await userEvent.type(screen.getByLabelText("New Password"), "7-chars");
  await userEvent.click(screen.getByRole("button"));
  expect(await screen.findByText(/at least 8 character/)).toBeInTheDocument();
  expect(reset).not.toHaveBeenCalled();
});
