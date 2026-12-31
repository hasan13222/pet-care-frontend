import { unwrap } from "@/lib/apiResult";
import { toImageForm } from "@/lib/imageFile";
import { uploadImage } from "@/services/uploadService";

/** Uploads images from the browser and returns their URLs in the same order. */
export const uploadImages = async (files: File[]) => {
  // Check all of them first, so nothing is uploaded when one is refused.
  const forms = files.map(toImageForm);
  const urls: string[] = [];
  // One request each, because the size limit applies to the whole request.
  for (const form of forms) {
    urls.push(unwrap(await uploadImage(form)).url);
  }
  return urls;
};
