import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const { login, push } = vi.hoisted(() => ({ login: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/hooks/auth.hooks", () => ({
  useUserLogin: () => ({ mutate: login, isPending: false }),
  useUserForgetPassword: () => ({ mutate: vi.fn() }),
}));

import { LoginForm } from "@/components/form/LoginForm";

async function submit(email: string, password: string) {
  const user = userEvent.setup();
  render(<LoginForm />);
  const emailInput = screen.getByLabelText("Email");
  const passwordInput = screen.getByLabelText("Password");
  await user.clear(emailInput);
  await user.type(emailInput, email);
  await user.clear(passwordInput);
  await user.type(passwordInput, password);
  await user.click(screen.getByRole("button", { name: "Login" }));
}

beforeEach(() => {
  login.mockReset();
  push.mockReset();
});

it("starts empty and hides the password", () => {
  render(<LoginForm />);
  expect(screen.getByLabelText("Email")).toHaveValue("");
  expect(screen.getByLabelText("Password")).toHaveValue("");
  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
});

it("submits valid credentials", async () => {
  await submit("owner@example.com", "secret");
  await waitFor(() =>
    expect(login).toHaveBeenCalledWith({
      email: "owner@example.com",
      password: "secret",
    }),
  );
});

it("rejects an invalid email", async () => {
  await submit("not-an-email", "secret");
  expect(await screen.findByText("Invalid email address")).toBeInTheDocument();
  expect(login).not.toHaveBeenCalled();
});

it("accepts a short password, which older accounts can have", async () => {
  await submit("owner@example.com", "abc");
  await waitFor(() => expect(login).toHaveBeenCalled());
});

it("asks for a missing password", async () => {
  render(<LoginForm />);
  await userEvent.type(screen.getByLabelText("Email"), "owner@example.com");
  await userEvent.click(screen.getByRole("button", { name: "Login" }));
  expect(await screen.findByText("Enter your password")).toBeInTheDocument();
  expect(login).not.toHaveBeenCalled();
});

it("links to signup", async () => {
  render(<LoginForm />);
  await userEvent.click(screen.getByRole("button", { name: "Create Account" }));
  expect(push).toHaveBeenCalledWith("/signup");
});
