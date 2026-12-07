// 環境変数が未設定のときの退避先。リポジトリに書かれている値なので、
// 本番でこれが使われているとセッションを誰でも偽造できる。
const FALLBACK_SECRET = 'default-fallback-secret-32-characters-minimum';

const isProduction = process.env.NODE_ENV === 'production';

// 本番で認証に必要な値が欠けているか。欠けている場合は管理機能を閉じる。
// モジュール読み込み時に例外を投げると公開ページまで落ちるため、旗だけ立てる。
export const SECRETS_MISSING = isProduction
    && (!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD);

if (SECRETS_MISSING) {
    console.error(
        '[設定エラー] 本番環境で SESSION_SECRET または ADMIN_PASSWORD が未設定です。'
        + ' 既定値で動かすとセッションを偽造できるため、管理画面と管理 API を停止します。'
    );
} else if (!isProduction && !process.env.SESSION_SECRET) {
    console.warn('[警告] SESSION_SECRET が未設定です。開発用の既定値で動いています。');
}

export const SESSION_OPTIONS = {
    password: process.env.SESSION_SECRET || FALLBACK_SECRET,
    cookieName: 'admin_session',
    cookieOptions: {
        secure: isProduction,
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 30, // 30 minutes
        // '/admin' にすると /api/* へのリクエストに Cookie が付かず、
        // API 側の認証確認が必ず失敗する（Cookie のパス一致の仕様）。
        path: '/'
    }
};
