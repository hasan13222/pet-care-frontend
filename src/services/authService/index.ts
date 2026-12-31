"use server";

import { cookies } from "next/headers";
import { toFailure } from "@/lib/apiResult";
import { authCookieOptions } from "@/lib/authCookies";
import { axiosPublic, axiosSecure } from "@/lib/axiosInstance";
import { sendImage } from "@/lib/sendImage";
import { jwtDecode } from "jwt-decode";

export type TLoginData = {
  email: string;
  password: string;
};

type TSession = { token: string; refreshToken: string };

const saveSession = async ({ token, refreshToken }: TSession) => {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", token, authCookieOptions());
  cookieStore.set("refreshToken", refreshToken, authCookieOptions());
};

export const loginUser = async (userData: TLoginData) => {
  try {
    const { data } = await axiosPublic.post("/api/auth/login", userData);
    if (data.success) {
      await saveSession(data);
    }

    return data;
  } catch (error) {
    return toFailure(error);
  }
};

export type TSignupData = TLoginData & {
  name: string;
  phone?: string;
  address?: string;
};

export const signupUser = async (payload: TSignupData, picture?: FormData) => {
  try {
    const { data } = await axiosPublic.post("/api/auth/signup", payload);
    return {
      ...data,
      pictureFailed: !!picture && !(await savePicture(payload, picture)),
    };
  } catch (error) {
    return toFailure(error);
  }
};

/** Uploads need a login, so log in to the new account just for this. */
const savePicture = async (
  { email, password }: TLoginData,
  picture: FormData
) => {
  try {
    const { data } = await axiosPublic.post("/api/auth/login", {
      email,
      password,
    });
    const headers = { Authorization: `Bearer ${data.token}` };
    const profile_picture = await sendImage(axiosPublic, picture, headers);
    await axiosPublic.put("/api/users/me", { profile_picture }, { headers });
    return true;
  } catch {
    return false;
  }
};

export const getCurrentUser = async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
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
      cookieStore.set("accessToken", token, authCookieOptions());
      decodedToken = await jwtDecode(token);
      return decodedToken;
    }
    return decodedToken;
  }

  return decodedToken;
};

export const getNewAccessToken = async () => {
  try {
    const refreshToken = (await cookies()).get("refreshToken")?.value;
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
    // The change ended every session. The new tokens continue this one, and
    // scripts in the browser must not see them.
    const { token, refreshToken, ...result } = data;
    if (token && refreshToken) {
      await saveSession({ token, refreshToken });
    }
    return result;
  } catch (error) {
    return toFailure(error);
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
  } catch (error) {
    return toFailure(error);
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
  } catch (error) {
    return toFailure(error);
  }
};

export const logout = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
};
