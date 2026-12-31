import { authCookieOptions } from '@/lib/authCookies';
import { getNewAccessToken } from '@/services/authService';
import { jwtDecode } from 'jwt-decode';
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const isExpired = (token: string) => jwtDecode(token).exp! * 1000 < Date.now();

export async function middleware(request: NextRequest) {
    const redirectToLogin = () => NextResponse.redirect(new URL('/login', request.url));

    const accessToken = request.cookies.get('accessToken')?.value;
    if (!accessToken) {
        return redirectToLogin();
    }
    if (!isExpired(accessToken)) {
        return NextResponse.next();
    }

    const renewedToken = await getNewAccessToken().catch(() => null);
    if (!renewedToken) {
        return redirectToLogin();
    }

    // cookies().set() is not allowed in middleware, so pass the renewed token to
    // the page through the request and to the browser through the response.
    request.cookies.set('accessToken', renewedToken);
    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set('accessToken', renewedToken, authCookieOptions());
    return response;
}
 
// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/',
    '/profile/:path*',
    '/explore',
    '/followers/:path*',
    '/following/:path*',
    '/change-password',
  ],
}
