import type { AxiosInstance, AxiosRequestConfig } from "axios";

/** Server-only: sends the image in `form` to the backend and returns its URL. */
export const sendImage = async (
  client: AxiosInstance,
  form: FormData,
  headers: AxiosRequestConfig["headers"] = {}
): Promise<string> => {
  const file = form.get("image") as File;
  const { data } = await client.post(
    "/api/uploads",
    Buffer.from(await file.arrayBuffer()),
    { headers: { ...headers, "Content-Type": file.type } }
  );
  return data.data.url;
};
