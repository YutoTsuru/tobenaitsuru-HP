import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getIronSession } from 'iron-session';
import { SECRETS_MISSING, SESSION_OPTIONS } from '../../../lib/session';
import { listBackups } from '../../../lib/backups';

export async function GET() {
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

        const list = await listBackups();

        // 既存のクライアント互換のため filename を id と同じ値で返す
        const backups = list.map(({ id, createdAt, size }) => ({
            id,
            filename: id,
            createdAt,
            size
        }));

        return NextResponse.json({ backups });

    } catch (error) {
        console.error('Failed to list backups:', error);
        return NextResponse.json({ error: 'Failed to list backups' }, { status: 500 });
    }
}
