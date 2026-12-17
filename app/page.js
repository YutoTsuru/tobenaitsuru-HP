import Link from 'next/link';
import { getContent } from '../lib/utils';
import { CHAPTERS } from '../lib/chapters';
import Gear from '../components/Gear';
import MakesBook from '../components/MakesBook';
import styles from './page.module.css';

// ページキャッシュを無効化（常に最新データを取得）
export const revalidate = 0;

export default async function Home() {
    const content = await getContent();
    const { subtitle } = content?.home || { subtitle: 'Thinking, Designing, Making' };
    // 下書き(isPublished: false)は公開ページに表示しない
    const makesItems = (content?.makes?.items || []).filter((item) => item.isPublished !== false);

    return (
        <div className={styles.hero}>
            {/* Background Gears */}
            <div className={styles.bgGear1}>
                <Gear size={600} duration={60} />
            </div>
            <div className={styles.bgGear2}>
                <Gear size={400} duration={40} reverse />
            </div>
            <div className={styles.bgGear3}>
                <Gear size={200} duration={30} />
            </div>

            <div className={styles.container}>
                {/* 扉。表紙をめくって最初に出る一枚 */}
                <header className={styles.titlePage}>
                    <h1 className={styles.titleName}>Tobenaitsuru</h1>
                    <span className={styles.titleRule} aria-hidden="true" />
                    <p className={styles.titleSub}>{subtitle}</p>
                </header>

                {/* 目次。この本の行き先はすべてここに出す */}
                <nav className={styles.contents} aria-label="目次">
                    <p className={styles.contentsLabel}>Contents</p>
                    <ul className={styles.contentsList}>
                        {CHAPTERS.map((entry) => (
                            <li key={entry.href} className={styles.contentsItem}>
                                <Link href={entry.href} className={styles.contentsLink}>
                                    <span className={styles.contentsNum}>{entry.num}</span>
                                    <span className={styles.contentsName}>{entry.label}</span>
                                    <span className={styles.contentsLeader} aria-hidden="true" />
                                    <span className={styles.contentsDesc}>{entry.desc}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* 口絵。最新の作品を見開きで見せる */}
                <section className={styles.carouselSection} aria-label="最新の作品">
                    <h2 className={styles.carouselTitle}>Latest Makes</h2>
                    <MakesBook items={makesItems} />
                </section>
            </div>
        </div>
    );
}
