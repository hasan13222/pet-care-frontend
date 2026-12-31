import { isAxiosError } from "axios";
import { redirect } from "next/navigation";

/**
 * For errors of `axiosSecure` in server components. A 401 means that the token
 * could not be renewed either, such as after a password change on another
 * device: `proxy.ts` can not see that, so the page sends the user to log in.
 */
export const throwOrLogin = (error: unknown): never => {
  if (isAxiosError(error) && error.response?.status === 401) {
    redirect("/session-ended");
  }
  // Unchanged: Next.js also uses errors, such as to mark a page as dynamic.
  throw error;
};
