import { getContent } from '../../lib/utils';
import ChapterPage from '../../components/ChapterPage';
import styles from './page.module.css';

// ページキャッシュを無効化（常に最新データを取得）
export const revalidate = 0;

export default async function Skills() {
    const content = await getContent();
    const { title, items } = content?.skills || { items: [] };

    return (
        <ChapterPage href="/skills" title={title}>
            <ul className={styles.list}>
                {items.map((item, index) => (
                    <li key={index} className={styles.entry} style={{ animationDelay: `${index * 0.08}s` }}>
                        <h3 className={styles.name}>{item.name}</h3>
                        <span className={styles.leader} aria-hidden="true" />
                        <p className={styles.level}>{item.level}</p>
                    </li>
                ))}
            </ul>
        </ChapterPage>
    );
}
