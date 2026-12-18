import { getContent } from '../../lib/utils';
import Gear from '../../components/Gear';
import ChapterPage from '../../components/ChapterPage';
import styles from './page.module.css';

// ページキャッシュを無効化（常に最新データを取得）
export const revalidate = 0;

export default async function Works() {
    const content = await getContent();
    const { title, status, items } = content?.works || { items: [] };

    return (
        <ChapterPage href="/works" title={title}>
            {items.length === 0 ? (
                <div className={styles.blank}>
                    <div className={styles.gearWrapper} aria-hidden="true">
                        {/* 桃色だと紙面でここだけ浮く。回りもゆっくりにして、白紙の透かしに留める */}
                        <Gear size={96} duration={48} color="var(--c-gear-color)" />
                    </div>
                    <p className={styles.statusText}>{status || "Coming Soon"}</p>
                    <p className={styles.note}>この章はまだ書かれていない</p>
                </div>
            ) : (
                <div>
                    {/* Future implementation for items */}
                </div>
            )}
        </ChapterPage>
    );
}
