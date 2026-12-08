import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';
import { getIronSession } from 'iron-session';
import { SECRETS_MISSING, SESSION_OPTIONS } from '../../../../lib/session';
import { saveContent } from '../../../../lib/utils'; // 既存の保存関数（KV更新+新規バックアップ）

const BACKUP_DIR = path.join(process.cwd(), 'data', 'backups');

// createBackup() が付ける名前だけを受け付ける
// 例: backup-2026-02-01T14-23-45-039Z.json
const BACKUP_FILENAME = /^backup-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z\.json$/;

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

        const { filename } = await request.json();

        if (!filename) {
            return NextResponse.json({ error: 'Filename required' }, { status: 400 });
        }

        // 受け取った名前をそのまま連結すると、上位階層を指せてしまう
        if (typeof filename !== 'string' || !BACKUP_FILENAME.test(filename)) {
            return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
        }

        const backupDir = path.resolve(BACKUP_DIR);
        const filepath = path.resolve(backupDir, filename);

        // 形式の確認に加えて、置き場の外を指していないことも確かめる
        if (!filepath.startsWith(backupDir + path.sep)) {
            return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
        }

        // ファイル存在確認
        try {
            await fs.access(filepath);
        } catch {
            return NextResponse.json({ error: 'Backup not found' }, { status: 404 });
        }

        // バックアップファイルを読み込み
        const fileContent = await fs.readFile(filepath, 'utf8');
        const content = JSON.parse(fileContent);

        // コンテンツを復元（KVへ保存 + 新しいバックアップ作成）
        // saveContent関数を再利用することで、復元操作自体も新しいバックアップとして記録される
        const success = await saveContent(content);

        if (!success) {
            return NextResponse.json({ error: 'Failed to restore content' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Restored successfully' });

    } catch (error) {
        console.error('Restore failed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
