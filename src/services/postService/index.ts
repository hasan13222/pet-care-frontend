"use server";
import { toFailure } from "@/lib/apiResult";
import { API_URL } from "@/lib/apiUrl";
import { axiosSecure } from "@/lib/axiosInstance";
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";

export interface TPost {
  description: string;
  type: "premium" | "regular";
  category: string;
  image_attachments?: string[];
}

const refreshPostLists = () => {
  revalidateTag("my-posts");
  revalidateTag("user-posts");
};

export const createPost = async (payload: TPost) => {
  try {
    const { data } = await axiosSecure.post("/api/posts", payload);
    refreshPostLists();
    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export const updatePost = async (postId: string, payload: Partial<TPost>) => {
  try {
    const { data } = await axiosSecure.patch(`/api/posts/${postId}`, payload);
    refreshPostLists();
    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export const paymentPost = async (postId: string) => {
  try {
    const { data } = await axiosSecure.patch(`/api/posts/${postId}/payment`);
    if (data.data.hasAccess) {
      refreshPostLists();
    }
    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export const confirmPaymentPost = async (postId: string) => {
  try {
    const { data } = await axiosSecure.patch(`/api/posts/${postId}/payment/confirm`);
    refreshPostLists();
    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export const interactPost = async (postId: string, body: Partial<TPost>, param: any) => {
  try {
    const { data } = await axiosSecure.patch(`/api/posts/${postId}/interact`, body, { params: param });
    refreshPostLists();
    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export const deletePost = async (postId: string) => {
  try {
    const { data } = await axiosSecure.delete(`/api/posts/${postId}`);
    refreshPostLists();
    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export type TFeedPage = {
  limit: number;
  /** The id of the last post on the previous page. */
  before?: string;
};

export const getAllPosts = async (params: TFeedPage) => {
  try {
    const { data } = await axiosSecure.get("/api/posts", { params });
    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export const getUserPosts = async (userId: string) => {
  try {
    const accessToken = cookies().get("accessToken")?.value;
    const res = await fetch(
      `${API_URL}/api/posts/${userId}`,
      {
        credentials: "include",
        headers: { Authorization: `Bearer ${accessToken}` },
        next: { tags: ["user-posts"] },
      }
    );
    return res.json();
  } catch (error: any) {
    throw new Error(error);
  }
};

export const getPostsSummary = async () => {
  try {
    const res = await fetch(
      `${API_URL}/api/posts/summary/total`,
      {
        next: { revalidate: 60 },
      }
    );
    return res.json();
  } catch (error: any) {
    throw new Error(error);
  }
};
