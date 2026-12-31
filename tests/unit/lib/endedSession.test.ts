// @vitest-environment node
import { expect, it } from "vitest";
import { throwOrLogin } from "@/lib/endedSession";
import { apiError } from "../../helpers/apiError";

const thrownFor = (error: unknown) => {
  try {
    return throwOrLogin(error);
  } catch (thrown) {
    return thrown;
  }
};

it("redirects when the session was ended", () => {
  expect(thrownFor(apiError(401, {}))).toMatchObject({
    digest: expect.stringContaining("/session-ended"),
  });
});

// Next.js recognises its own errors only when they are not wrapped.
it("passes on every other error unchanged", () => {
  for (const error of [apiError(500, {}), new Error("Dynamic server usage")]) {
    expect(thrownFor(error)).toBe(error);
  }
});
