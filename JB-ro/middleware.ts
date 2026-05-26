import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
    const {pathname} = request.nextUrl;

    // 보호된 라우트: plan (AI플래너), historyAI (챗봇)
    const protectedPaths = ["/plan", "/historyAI"];
    const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));

    if (isProtectedPath) {
        const accessToken = request.cookies.get('accessToken')?.value;

        if(!accessToken) {
            const loginErrorUrl = new URL('/', request.url);
            loginErrorUrl.searchParams.set('loginError', '로그인이 필요한 메뉴입니다.');
            return NextResponse.redirect(loginErrorUrl);
        }
    }

    return NextResponse.next();
};

export const config = {
    matcher: ['/plan/:path*', '/historyAI/:path*']
};