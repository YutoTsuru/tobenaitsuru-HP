import { getContent } from '../../lib/utils';
import ChapterPage from '../../components/ChapterPage';
import styles from './page.module.css';

// ページキャッシュを無効化（常に最新データを取得）
export const revalidate = 0;

export default async function About() {
    const content = await getContent();
    const { title, content: aboutContent, profile } = content?.about || {};

    return (
        <ChapterPage href="/about" title={title}>
            <section className={styles.section}>
                <h2 className={styles.heading}>Profile</h2>
                <p className={styles.text}>{profile}</p>
            </section>

            <section className={styles.section}>
                <h2 className={styles.heading}>Background</h2>
                <p className={styles.text}>{aboutContent}</p>
            </section>
        </ChapterPage>
    );
}
