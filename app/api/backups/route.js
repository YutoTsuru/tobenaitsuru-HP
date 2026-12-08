import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';
import { getIronSession } from 'iron-session';
import { SECRETS_MISSING, SESSION_OPTIONS } from '../../../lib/session';

const BACKUP_DIR = path.join(process.cwd(), 'data', 'backups');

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

        // ディレクトリ確認
        try {
            await fs.access(BACKUP_DIR);
        } catch {
            return NextResponse.json({ backups: [] });
        }

        // ファイル一覧取得
        const files = await fs.readdir(BACKUP_DIR);
        const backupFiles = files.filter(f => f.startsWith('backup-') && f.endsWith('.json'));

        // 詳細情報取得
        const backups = await Promise.all(backupFiles.map(async (filename) => {
            const filepath = path.join(BACKUP_DIR, filename);
            const stats = await fs.stat(filepath);

            return {
                id: filename,
                filename: filename,
                createdAt: stats.birthtime.toISOString(), // 作成日時
                size: stats.size
            };
        }));

        // 新しい順にソート
        backups.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        return NextResponse.json({ backups });

    } catch (error) {
        console.error('Failed to list backups:', error);
        return NextResponse.json({ error: 'Failed to list backups' }, { status: 500 });
    }
}
