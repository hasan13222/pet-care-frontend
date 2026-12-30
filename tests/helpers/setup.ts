import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

beforeEach(() => {
  // Unit tests must not reach the network; a test that needs fetch stubs it.
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("Unexpected network call"))),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
