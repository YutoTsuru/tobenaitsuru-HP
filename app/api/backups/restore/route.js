import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getIronSession } from 'iron-session';
import { SECRETS_MISSING, SESSION_OPTIONS } from '../../../../lib/session';
import { getContent, saveContent } from '../../../../lib/utils';
import { BACKUP_ID, createBackup, getBackupContent } from '../../../../lib/backups';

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

        // createBackup() が付ける id の形だけを受け付ける
        if (typeof filename !== 'string' || !BACKUP_ID.test(filename)) {
            return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
        }

        const content = await getBackupContent(filename);
        if (content === null) {
            return NextResponse.json({ error: 'Backup not found' }, { status: 404 });
        }

        // 中身が壊れたバックアップで全コンテンツを潰さないよう、形だけ確かめる
        if (typeof content !== 'object' || Array.isArray(content)) {
            return NextResponse.json({ error: 'Backup is corrupted' }, { status: 500 });
        }

        // これから上書きされる今の内容を、先に退避しておく。
        // バックアップは「保存した後の姿」を残す作りなので、退避しないと
        // 直前の編集がバックアップに失敗していた場合に、戻る先が無くなる。
        const current = await getContent();
        const guard = await createBackup(current);
        if (!guard.ok) {
            console.error('Pre-restore backup failed:', guard.error);
            return NextResponse.json(
                { error: '復元前の退避に失敗したため、復元を中止しました' },
                { status: 500 },
            );
        }

        // コンテンツを復元（KVへ保存 + 新しいバックアップ作成）
        const result = await saveContent(content);

        if (!result.ok) {
            return NextResponse.json({ error: 'Failed to restore content' }, { status: 500 });
        }

        if (!result.backupOk) {
            return NextResponse.json({ success: true, warning: 'バックアップの作成に失敗しました' });
        }

        return NextResponse.json({ success: true, message: 'Restored successfully' });

    } catch (error) {
        console.error('Restore failed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
