import { AxiosError, type InternalAxiosRequestConfig } from "axios";

/** The error axios throws when the backend answers with `status`. */
export const apiError = (status: number, data: unknown) => {
  const config = {} as InternalAxiosRequestConfig;
  return new AxiosError(`Request failed with status code ${status}`, undefined, config, null, {
    data,
    status,
    statusText: "",
    headers: {},
    config,
  });
};
