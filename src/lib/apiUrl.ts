/** The only place that reads the backend address. */
export const API_URL =
  process.env.NEXT_PUBLIC_VITE_BASEAPI ||
  "https://pet-care-server-nu.vercel.app";
