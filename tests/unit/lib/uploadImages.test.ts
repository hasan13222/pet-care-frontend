import { beforeEach, expect, it, vi } from "vitest";

const uploadImage = vi.hoisted(() => vi.fn());
vi.mock("@/services/uploadService", () => ({ uploadImage }));

import { uploadImages } from "@/lib/uploadImages";

const image = (name: string, type = "image/png", size = 3) =>
  new File([new Uint8Array(size)], name, { type });

beforeEach(() => {
  uploadImage.mockReset().mockImplementation(async (form: FormData) => ({
    success: true,
    url: `https://i.ibb.co/${(form.get("image") as File).name}`,
  }));
});

it("returns the addresses in the order of the files", async () => {
  await expect(uploadImages([image("a.png"), image("b.png")])).resolves.toEqual([
    "https://i.ibb.co/a.png",
    "https://i.ibb.co/b.png",
  ]);
});

it.each([
  ["another file type", image("b.svg", "image/svg+xml"), "b.svg is not a JPEG"],
  ["a file over 4 MB", image("b.png", "image/png", 4 * 1024 * 1024 + 1), "larger than 4 MB"],
])("uploads nothing when one is %s", async (_name, file, message) => {
  await expect(uploadImages([image("a.png"), file])).rejects.toThrow(message);
  expect(uploadImage).not.toHaveBeenCalled();
});

it("reports the server's message", async () => {
  uploadImage.mockResolvedValue({ success: false, message: "Try again later" });
  await expect(uploadImages([image("a.png")])).rejects.toThrow("Try again later");
});
