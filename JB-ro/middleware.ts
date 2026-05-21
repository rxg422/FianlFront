import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
    const {pathname} = request.nextUrl;

    if (pathname.startsWith("/plan")) {
        const accessToken = request.cookies.get('accessToken')?.value;
        const role = request.cookies.get('role')?.value;

        if(!accessToken) {
            return NextResponse.redirect(new URL('/', request.url));
        }
    }

    return NextResponse.next();
};

export const config = {
    matcher: ['/plan/:path*']
};