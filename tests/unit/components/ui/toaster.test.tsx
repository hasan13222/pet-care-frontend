import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Toaster } from "@/components/ui/toaster";
import { toast } from "@/hooks/use-toast";

it("closes a message with a named button that shows without hovering", () => {
  render(<Toaster />);
  act(() => {
    toast({ title: "Login error" });
  });
  const close = screen.getByRole("button", { name: "Close" });
  // Touch screens can not hover.
  expect(close.className).not.toContain("opacity-0");

  fireEvent.click(close);
  expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
});
