"use server";

import { cookies } from "next/headers";
import { authCookieOptions } from "@/lib/authCookies";
import { axiosPublic, axiosSecure } from "@/lib/axiosInstance";
import { jwtDecode } from "jwt-decode";

export type TLoginData = {
  email: string;
  password: string;
};

export const loginUser = async (userData: TLoginData) => {
  try {
    const { data } = await axiosPublic.post("/api/auth/login", userData);
    if (data.success) {
      cookies().set("accessToken", data?.token, authCookieOptions());
      cookies().set("refreshToken", data?.refreshToken, authCookieOptions());
    }

    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export const signupUser = async (payload: any) => {
  try {
    const { data } = await axiosPublic.post("/api/auth/signup", payload);

    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export const getCurrentUser = async () => {
  const accessToken = cookies().get("accessToken")?.value;
  let decodedToken = null;

  if (accessToken) {
    decodedToken = await jwtDecode(accessToken);
    const isTokenExpired = decodedToken.exp * 1000 < Date.now();
    if (isTokenExpired) {
      // A session that cannot be renewed counts as logged out.
      const token = await getNewAccessToken().catch(() => null);
      if (!token) {
        return null;
      }
      cookies().set("accessToken", token, authCookieOptions());
      decodedToken = await jwtDecode(token);
      return decodedToken;
    }
    return decodedToken;
  }

  return decodedToken;
};

export const getNewAccessToken = async () => {
  try {
    const refreshToken = cookies().get("refreshToken")?.value;
    if (!refreshToken) {
      return null;
    }
    const decodedToken = jwtDecode(refreshToken);
    const isTokenExpired = decodedToken.exp! * 1000 < Date.now();
    if (isTokenExpired) {
      return null;
    }

    const res = await axiosPublic({
      url: "/api/auth/refresh-token",
      method: "POST",
      withCredentials: true,
      headers: {
        cookie: `refreshToken=${refreshToken}`,
      },
    });
    return res.data?.data?.token;
  } catch (error) {
    throw new Error("Failed to get new access token" + error);
  }
};

export type TChangePassword = {
  oldPassword: string;
  newPassword: string;
};

export const changeUserPassword = async (payload: TChangePassword) => {
  try {
    const { data } = await axiosSecure.post(
      "/api/auth/change-password",
      payload
    );
    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export type TResetPassword = {
  token: string;
  newPassword: string;
};

export const resetUserPassword = async (payload: TResetPassword) => {
  try {
    const { data } = await axiosPublic.post(
      "/api/auth/reset-password",
      payload
    );
    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export type TForgetPassword = {
  email: string;
};

export const forgetUserPassword = async (payload: TForgetPassword) => {
  try {
    const { data } = await axiosPublic.post(
      "/api/auth/forget-password",
      payload
    );
    return data;
  } catch (error: any) {
    throw new Error(error);
  }
};

export const logout = async () => {
  cookies().delete("accessToken");
  cookies().delete("refreshToken");
};
