import { getContent } from '../../lib/utils';
import Image from 'next/image';
import ChapterPage from '../../components/ChapterPage';
import TechBadgeList from '../../components/TechBadgeList';
import styles from './page.module.css';

// ページキャッシュを無効化（常に最新データを取得）
export const revalidate = 0;

export const metadata = {
    title: 'Makes | Tobenaitsuru',
    description: 'My creations, products, and experiments.',
};

// 不正なURLでも throw させずホスト名を取り出す
function getHostname(url) {
    try {
        return new URL(url).hostname;
    } catch {
        return url;
    }
}

/** 図版の通し番号。01, 02 … と二桁で揃える */
function plateNumber(index) {
    return String(index + 1).padStart(2, '0');
}

export default async function MakesPage() {
    const content = await getContent();
    const makes = content.makes || { title: 'Makes', items: [] };
    // 下書き(isPublished: false)は公開ページに表示しない
    const publishedItems = (makes.items || []).filter((item) => item.isPublished !== false);

    return (
        <ChapterPage href="/makes" title={makes.title} wide>
            {publishedItems.length > 0 ? (
                <ul className={styles.plates}>
                    {publishedItems.map((item, index) => (
                        <li key={item.id} className={styles.plate}>
                            <figure className={styles.figure}>
                                <div className={styles.frame}>
                                    {item.thumbnail ? (
                                        <Image
                                            src={item.thumbnail}
                                            alt={item.title}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 420px"
                                            className={styles.thumbnail}
                                        />
                                    ) : (
                                        <div className={styles.noImage}>No Image</div>
                                    )}
                                </div>
                                <figcaption className={styles.caption}>
                                    <span className={styles.plateNo}>No. {plateNumber(index)}</span>
                                    <h2 className={styles.plateTitle}>{item.title}</h2>
                                </figcaption>
                            </figure>

                            <p className={styles.description}>{item.description}</p>

                            <TechBadgeList techStack={item.techStack} />

                            {item.externalUrl && (
                                <a
                                    href={item.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.link}
                                >
                                    {getHostname(item.externalUrl)}
                                    <span className={styles.linkMark} aria-hidden="true">↗</span>
                                </a>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={styles.empty}>まだ何も綴じられていない。</p>
            )}
        </ChapterPage>
    );
}
