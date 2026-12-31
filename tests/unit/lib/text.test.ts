import { expect, it } from "vitest";
import { formatDateTime, isBlankHtml, profileText } from "@/lib/text";

it("recognises blank editor content", () => {
  for (const html of ["", "<p><br></p>", "<p> &nbsp;</p><p></p>"]) {
    expect(isBlankHtml(html)).toBe(true);
  }
  for (const html of ["<p>0</p>", '<p><img src="a.png"></p>']) {
    expect(isBlankHtml(html)).toBe(false);
  }
});

it("shows no date when there is none", () => {
  expect(formatDateTime(undefined)).toBe("");
  expect(formatDateTime("2026-01-02T12:00:00")).toBe("01-02-26, 12:00:00 pm");
});

it("hides missing profile values, also ones saved as text", () => {
  expect([undefined, null, "undefined", "null", ""].map(profileText)).toEqual(Array(5).fill(""));
  expect(profileText("0123")).toBe("0123");
});
