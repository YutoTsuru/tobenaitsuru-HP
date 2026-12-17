import { getContent } from '../../lib/utils';
import ChapterPage from '../../components/ChapterPage';
import styles from './page.module.css';

// ページキャッシュを無効化（常に最新データを取得）
export const revalidate = 0;

export default async function Contact() {
    const content = await getContent();
    const { title, email, github, twitter, zenn, note } = content?.contact || {};
    const formatLinkText = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

    // 目次と同じ「項目名 …… 値」の組みにするため、行の形を揃えてから描く
    const entries = [
        email && { label: 'Email', href: `mailto:${email}`, text: email, external: false },
        github && { label: 'GitHub', href: github, text: formatLinkText(github), external: true },
        twitter && { label: 'Twitter / X', href: twitter, text: formatLinkText(twitter), external: true },
        zenn && { label: 'Zenn', href: zenn, text: formatLinkText(zenn), external: true },
        note && { label: 'note', href: note, text: formatLinkText(note), external: true },
    ].filter(Boolean);

    return (
        <ChapterPage href="/contact" title={title}>
            <ul className={styles.list}>
                {entries.map((entry) => (
                    <li key={entry.label} className={styles.item}>
                        <span className={styles.label}>{entry.label}</span>
                        <span className={styles.leader} aria-hidden="true" />
                        <a
                            href={entry.href}
                            className={styles.link}
                            {...(entry.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        >
                            {entry.text}
                        </a>
                    </li>
                ))}
            </ul>
        </ChapterPage>
    );
}
