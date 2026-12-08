import { NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { SECRETS_MISSING, SESSION_OPTIONS } from './lib/session';

export async function middleware(request) {
    const { pathname } = request.nextUrl;

    // ログインページは除外
    if (pathname === '/admin/login') {
        return NextResponse.next();
    }

    // 必要な環境変数が欠けている間は、管理画面へ入れない
    if (SECRETS_MISSING) {
        const url = new URL('/admin/login?configError=true', request.url);
        return NextResponse.redirect(url);
    }

    // セッション確認
    const response = NextResponse.next();
    const session = await getIronSession(request, response, SESSION_OPTIONS);

    // 未認証の場合
    if (!session.isLoggedIn) {
        const url = new URL('/admin/login', request.url);
        return NextResponse.redirect(url);
    }

    // タイムアウトチェック（30分非アクティブ）
    const now = Date.now();
    const lastActivity = session.lastActivity || 0;
    const timeout = 30 * 60 * 1000; // 30分

    if (now - lastActivity > timeout) {
        // タイムアウト
        session.destroy();
        const url = new URL('/admin/login?timeout=true', request.url);
        return NextResponse.redirect(url);
    }

    // 最終アクセス時刻を更新
    session.lastActivity = now;
    await session.save();

    return response;
}

export const config = {
    matcher: '/admin/:path*'
};
