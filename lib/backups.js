import { kv } from '@vercel/kv';

const INDEX_KEY = 'backup:index'; // 新しい順に id を並べた Redis List
const KEEP = 30;

// createBackup() が付ける id だけを受け付ける
// 例: backup-2026-02-01T14-23-45-039Z-3f9a
export const BACKUP_ID = /^backup-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-[0-9a-f]{4}$/;

const recordKey = (id) => `backup:${id}`;

// 成功 { ok: true, id } / 失敗 { ok: false, error }。例外は投げない
export async function createBackup(content) {
    try {
        const now = new Date();
        // 末尾の 4 文字は、同じミリ秒に 2 件作ったときの衝突よけ
        const id = `backup-${now.toISOString().replace(/[:.]/g, '-')}-${crypto.randomUUID().slice(0, 4)}`;
        const size = Buffer.byteLength(JSON.stringify(content), 'utf8');

        await kv.set(recordKey(id), { id, createdAt: now.toISOString(), size, content });
        await kv.lpush(INDEX_KEY, id);

        // 31件目以降を本体ごと削除する
        const overflow = await kv.lrange(INDEX_KEY, KEEP, -1);
        if (overflow.length > 0) {
            await kv.del(...overflow.map(recordKey));
            await kv.ltrim(INDEX_KEY, 0, KEEP - 1);
        }

        return { ok: true, id };
    } catch (error) {
        return { ok: false, error: error?.message ?? String(error) };
    }
}

// 新しい順。content は含めない
export async function listBackups() {
    const ids = await kv.lrange(INDEX_KEY, 0, KEEP - 1);
    if (ids.length === 0) return [];

    const records = await kv.mget(...ids.map(recordKey));

    // 本体が消えているインデックスの迷子は読み飛ばす
    return records
        .filter(Boolean)
        .map(({ id, createdAt, size }) => ({ id, createdAt, size }));
}

export async function getBackupContent(id) {
    const record = await kv.get(recordKey(id));
    return record?.content ?? null;
}
