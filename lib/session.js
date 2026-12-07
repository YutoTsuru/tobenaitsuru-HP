export const SESSION_OPTIONS = {
    password: process.env.SESSION_SECRET || 'default-fallback-secret-32-characters-minimum',
    cookieName: 'admin_session',
    cookieOptions: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 30, // 30 minutes
        // '/admin' にすると /api/* へのリクエストに Cookie が付かず、
        // API 側の認証確認が必ず失敗する（Cookie のパス一致の仕様）。
        path: '/'
    }
};
