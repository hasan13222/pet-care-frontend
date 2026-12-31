"use server";
import { toFailure } from "@/lib/apiResult";
import { axiosSecure } from "@/lib/axiosInstance";
import { sendImage } from "@/lib/sendImage";

export const uploadImage = async (form: FormData) => {
  try {
    return { success: true as const, url: await sendImage(axiosSecure, form) };
  } catch (error) {
    return toFailure(error);
  }
};
