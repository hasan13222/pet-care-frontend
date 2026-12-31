import { isAxiosError } from "axios";

export type TApiFailure = { success: false; message: string };

type TErrorBody = {
  message?: string;
  errorSources?: { path?: string | number; message: string }[];
};

/**
 * Turns a failed request into a value. In production Next.js hides the message
 * of an error thrown by a server action, so services return this instead.
 */
export const toFailure = (error: unknown): TApiFailure => {
  const fail = (message: string): TApiFailure => ({ success: false, message });
  if (!isAxiosError<TErrorBody>(error)) {
    return fail("Something went wrong. Please try again.");
  }
  if (!error.response) {
    return fail("The server could not be reached. Please try again.");
  }

  const { status, data } = error.response;
  // The text of an unexpected server error is not meant for users.
  if (status === 500 || !data?.message) {
    return fail("Something went wrong on the server. Please try again.");
  }
  if (data.message === "Validation Error" && data.errorSources?.length) {
    return fail(
      data.errorSources
        .map(({ path, message }) => (path ? `${path}: ${message}` : message))
        .join(", ")
    );
  }
  return fail(data.message);
};

/** Throws the message of a failure, so that TanStack Query sees an error. */
export const unwrap = <T>(result: T | TApiFailure): T => {
  const failure = result as TApiFailure | undefined;
  if (failure?.success === false) {
    throw new Error(failure.message);
  }
  return result as T;
};
