import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  paymentPost: vi.fn(),
  confirmPaymentPost: vi.fn(),
  createPaymentMethod: vi.fn(),
  confirmCardPayment: vi.fn(),
  toast: vi.fn(),
}));
const { paymentPost, confirmPaymentPost, createPaymentMethod, confirmCardPayment, toast } = mocks;
vi.mock("@/services/postService", () => ({
  paymentPost: mocks.paymentPost,
  confirmPaymentPost: mocks.confirmPaymentPost,
}));
vi.mock("@/hooks/use-toast", () => ({ toast: mocks.toast }));
vi.mock("@/hooks/user.hooks", () => ({
  useGetMyProfile: () => ({ data: { data: { name: "Test Owner", email: "o@example.com" } } }),
}));
vi.mock("@stripe/react-stripe-js", () => ({
  CardElement: () => <div>card form</div>,
  useElements: () => ({ getElement: () => "card" }),
  useStripe: () => ({
    createPaymentMethod: mocks.createPaymentMethod,
    confirmCardPayment: mocks.confirmCardPayment,
  }),
}));

import PremiumUnlock from "@/components/shared/PremiumUnlock";

async function pay() {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PremiumUnlock postId="p1" />
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole("button", { name: "See Full Content for $20" }));
  await user.click(screen.getByRole("button", { name: "Pay $20" }));
}

const expectToast = (content: object) =>
  waitFor(() => expect(toast).toHaveBeenCalledWith(expect.objectContaining(content)));

beforeEach(() => {
  Object.values(mocks).forEach((mock) => mock.mockReset());
  paymentPost.mockResolvedValue({ data: { hasAccess: false, clientSecret: "secret" } });
  confirmPaymentPost.mockResolvedValue({ data: { hasAccess: true } });
  createPaymentMethod.mockResolvedValue({ paymentMethod: { id: "pm_1" } });
  confirmCardPayment.mockResolvedValue({ paymentIntent: { status: "succeeded" } });
});

it("charges the card, then asks the server to unlock the post", async () => {
  // The dialog must be gone before Stripe opens a 3-D Secure window.
  confirmCardPayment.mockImplementation(async () => {
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(confirmPaymentPost).not.toHaveBeenCalled();
    return { paymentIntent: { status: "succeeded" } };
  });
  await pay();
  await expectToast({ title: "post payment success" });
  expect(confirmCardPayment).toHaveBeenCalledWith("secret", { payment_method: "pm_1" });
  expect(confirmPaymentPost).toHaveBeenCalledWith("p1");
});

it("does not unlock the post when the card is declined", async () => {
  confirmCardPayment.mockResolvedValue({ error: { message: "Your card was declined." } });
  await pay();
  await expectToast({
    title: "post payment error",
    description: "Your card was declined.",
  });
  expect(confirmPaymentPost).not.toHaveBeenCalled();
});

it("keeps the dialog open when the card details are wrong", async () => {
  createPaymentMethod.mockResolvedValue({ error: { message: "Incomplete number." } });
  await pay();
  await expectToast({ description: "Incomplete number." });
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  expect(confirmCardPayment).not.toHaveBeenCalled();
});

it("does not charge again when an earlier payment went through", async () => {
  paymentPost.mockResolvedValue({ data: { hasAccess: true } });
  await pay();
  await expectToast({ title: "post payment success" });
  expect(createPaymentMethod).not.toHaveBeenCalled();
  expect(screen.queryByRole("alertdialog")).toBeNull();
});

it("says that the user is not charged twice when unlocking fails", async () => {
  confirmPaymentPost.mockRejectedValue(new Error("offline"));
  await pay();
  await expectToast({ description: expect.stringContaining("not be charged twice") });
});
