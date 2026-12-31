/** For the `accept` attribute of file inputs. The server checks it again. */
export const IMAGE_TYPES = "image/jpeg,image/png,image/gif,image/webp";

// Vercel refuses requests over 4.5 MB.
const MAX_IMAGE_MB = 4;

/** Checks an image and wraps it for a server action. */
export const toImageForm = (file: File) => {
  if (!IMAGE_TYPES.split(",").includes(file.type)) {
    throw new Error(`${file.name} is not a JPEG, PNG, GIF or WebP image.`);
  }
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
    throw new Error(`${file.name} is larger than ${MAX_IMAGE_MB} MB.`);
  }
  const form = new FormData();
  form.append("image", file);
  return form;
};
