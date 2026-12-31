"use server";
import { TUserProfile } from "@/hooks/user.hooks";
import { toFailure } from "@/lib/apiResult";
import { axiosSecure } from "@/lib/axiosInstance";
import { throwOrLogin } from "@/lib/endedSession";
import { revalidatePath } from "next/cache";

export const getCurrentUserProfile = async () => {
  try {
    const { data } = await axiosSecure.get(`/api/users/me`);
    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export const getUserProfile = async (userId: string) => {
  try {
    const { data } = await axiosSecure.get(`/api/users/${userId}`);
    return data;
  } catch (error) {
    return throwOrLogin(error);
  }
};

export const updateProfile = async (
  payload: Partial<TUserProfile>
) => {
  try {
    const { data } = await axiosSecure.put(`/api/users/me`, payload);
    revalidatePath("/profile");
    return data;
  } catch (error) {
    return toFailure(error);
  }
};


export const followUser = async (userId: string, payload: {following: string}) => {
  try {
    const { data } = await axiosSecure.patch(`/api/users/${userId}/follow`, payload);
    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export type TFollow = {following: string}

export const unfollowUser = async (userId: string, payload: TFollow) => {
  try {
    const { data } = await axiosSecure.patch(`/api/users/${userId}/unfollow`, payload);
    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export const getUserFollowers = async (userId?: string) => {
  // Pages also ask for the followers of a user that does not exist.
  if (!userId) {
    return { data: [] };
  }
  try {
    const { data } = await axiosSecure.get(`/api/users/followers/${userId}`);
    return data;
  } catch (error) {
    return throwOrLogin(error);
  }
};

export const getAllUsers = async () => {
  try {
    const { data } = await axiosSecure.get("/api/users");
    return data;
  } catch (error) {
    return throwOrLogin(error);
  }
};
