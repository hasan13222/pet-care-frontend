import { NextRequest, NextResponse } from "next/server";

/** Pages can not delete cookies while they render, so they redirect here. */
export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");
  return response;
}
