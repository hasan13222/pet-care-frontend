import { authCookieOptions } from "@/lib/authCookies";
import { getNewAccessToken } from "@/services/authService";
import axios, { type InternalAxiosRequestConfig } from "axios"
import { cookies } from "next/headers";
const baseURL = process.env.NEXT_PUBLIC_VITE_BASEAPI || 'https://pet-care-server-nu.vercel.app';
export const axiosPublic = axios.create({baseURL});
export const axiosSecure = axios.create({baseURL, withCredentials: true});
// export const axiosPublic = axios.create({baseURL: 'http://localhost:5000'});
// export const axiosSecure = axios.create({baseURL: 'http://localhost:5000', withCredentials: true});


axiosSecure.interceptors.request.use(
  function (config: InternalAxiosRequestConfig & { sent?: boolean }) {
    // A retry already carries the renewed token; the cookie may still be old.
    if (config.sent) {
      return config;
    }

    const cookieStore = cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

axiosSecure.interceptors.response.use(
  function (response) {
    return response;
  },
  async function (error) {
    const config = error.config;

    if (error?.response?.status === 401 && !config?.sent) {
      config.sent = true;
      const accessToken = await getNewAccessToken().catch(() => null);
      if (!accessToken) {
        return Promise.reject(error);
      }

      config.headers["Authorization"] = `Bearer ${accessToken}`;
      try {
        cookies().set("accessToken", accessToken, authCookieOptions());
      } catch {
        // Server components cannot set cookies while rendering. The retry still
        // works, and a later server action or middleware run saves a new token.
      }

      return axiosSecure(config);
    } else {
      return Promise.reject(error);
    }
  }
);

