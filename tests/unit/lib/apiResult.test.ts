import { AxiosError } from "axios";
import { expect, it } from "vitest";
import { toFailure, unwrap } from "@/lib/apiResult";
import { apiError } from "../../helpers/apiError";

it.each([
  ["the server's message", apiError(409, { message: "Already in use" }), "Already in use"],
  [
    "each invalid field",
    apiError(400, {
      message: "Validation Error",
      errorSources: [
        { path: "email", message: "Invalid email address" },
        { path: "", message: "Send one thing" },
      ],
    }),
    "email: Invalid email address, Send one thing",
  ],
  ["no internals of a crash", apiError(500, { message: "db at 10.0.0.1" }), /went wrong on the server/],
  ["a fallback for an HTML error page", apiError(504, "<html>"), /went wrong on the server/],
  ["that the server is unreachable", new AxiosError("ECONNREFUSED"), /could not be reached/],
  ["nothing about other errors", new Error("secret"), /^Something went wrong. Please/],
])("reports %s", (_name, error, message) => {
  expect(toFailure(error)).toEqual({
    success: false,
    message: expect.stringMatching(message),
  });
});

it("unwraps results and throws failures", () => {
  expect(unwrap({ success: true, data: 1 })).toEqual({ success: true, data: 1 });
  expect(() => unwrap({ success: false, message: "No" })).toThrow("No");
});
