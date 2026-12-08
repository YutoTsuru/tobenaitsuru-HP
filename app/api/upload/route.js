import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { cookies } from 'next/headers';
import { getIronSession } from 'iron-session';
import { SECRETS_MISSING, SESSION_OPTIONS } from '../../../lib/session';

// 用途は作品のサムネイルなので、画像以外は受け取らない
const ALLOWED_TYPES = new Map([
    ['image/png', 'png'],
    ['image/jpeg', 'jpg'],
    ['image/webp', 'webp'],
    ['image/gif', 'gif']
]);
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

// 保存名に使える形へ整える（拡張子は呼び出し側で付け直す）
function safeBaseName(name) {
    const withoutExt = String(name || '').replace(/\.[^.]*$/, '');
    const ascii = withoutExt.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    return ascii.slice(0, 60) || 'upload';
}

export async function POST(request) {
    try {
        if (SECRETS_MISSING) {
            return NextResponse.json({ error: 'Server is not configured' }, { status: 503 });
        }

        // 認証チェック
        const cookieStore = await cookies();
        const session = await getIronSession(cookieStore, SESSION_OPTIONS);

        if (!session.isLoggedIn) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get('file');

        if (!file || typeof file.arrayBuffer !== 'function') {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const extension = ALLOWED_TYPES.get(file.type);
        if (!extension) {
            return NextResponse.json(
                { error: `Unsupported file type: ${file.type || 'unknown'}` },
                { status: 400 }
            );
        }

        if (!file.size) {
            return NextResponse.json({ error: 'Empty file' }, { status: 400 });
        }

        if (file.size > MAX_BYTES) {
            return NextResponse.json(
                { error: `File too large (max ${MAX_BYTES / 1024 / 1024}MB)` },
                { status: 400 }
            );
        }

        // 拡張子は送られてきた名前ではなく、判定した種類から決める
        const filename = `${safeBaseName(file.name)}.${extension}`;

        // Upload to Vercel Blob
        const blob = await put(filename, file, {
            access: 'public',
            contentType: file.type,
            addRandomSuffix: true // Prevent overwrite errors
        });

        return NextResponse.json({ url: blob.url });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: `Upload failed: ${error.message}` }, { status: 500 });
    }
}
