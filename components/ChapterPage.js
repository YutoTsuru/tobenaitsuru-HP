import { CHAPTERS } from '../lib/chapters';
import styles from './ChapterPage.module.css';

/**
 * 章のページの台紙。
 *
 * 各章はこれで包む。綴じ側の影と小口の余白を持った一枚の紙として組み、
 * 冒頭に章の扉（章番号・章題・細い罫・ひとこと）を置く。
 * 章番号と説明は lib/chapters.js から引くので、ページ側では持たない。
 *
 * サーバーコンポーネントのままにしたいので、現在地は usePathname ではなく
 * href を受け取って決める。
 *
 * wide を渡すと本文の幅の上限を外す。図版を並べる章など、
 * 一行の長さではなく図の大きさで幅が決まるページ用。
 */
export default function ChapterPage({ href, title, wide = false, children }) {
    const chapter = CHAPTERS.find((entry) => entry.href === href);

    return (
        <article className={styles.sheet}>
            <header className={styles.chapterHead}>
                {chapter && (
                    <p className={styles.chapterNum}>
                        <span className={styles.chapterNumWord}>Chapter</span>
                        <span className={styles.chapterNumRoman}>{chapter.num}</span>
                    </p>
                )}
                <h1 className={styles.chapterTitle}>{title || chapter?.label}</h1>
                <span className={styles.chapterRule} aria-hidden="true" />
                {chapter && <p className={styles.chapterDesc}>{chapter.desc}</p>}
            </header>

            <div className={`${styles.body}${wide ? ` ${styles.bodyWide}` : ''}`}>{children}</div>
        </article>
    );
}
