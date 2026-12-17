'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CHAPTERS, COVER } from '../lib/chapters';
import styles from './Navigation.module.css';

// 柱に並べるのは「表紙」と各章。並び順も章番号も lib/chapters.js が持っている
const NAV_ITEMS = [COVER, ...CHAPTERS];

function isCurrentPath(pathname, href) {
    if (href === '/') {
        return pathname === '/';
    }
    return pathname.startsWith(href);
}

/**
 * 柱（ランニングヘッド）の章立て。
 * いま読んでいる章には、しおりの紐が垂れる。
 */
export default function Navigation() {
    const pathname = usePathname();
    const [isQuickOpen, setIsQuickOpen] = useState(false);

    useEffect(() => {
        setIsQuickOpen(false);
    }, [pathname]);

    return (
        <nav className={styles.nav} aria-label="章立て">
            <ul className={styles.navList}>
                {NAV_ITEMS.map((item) => {
                    const current = isCurrentPath(pathname, item.href);
                    const activeClass = current ? styles.navLinkActive : '';
                    return (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                className={`${styles.navLink} ${activeClass}`.trim()}
                                aria-current={current ? 'page' : undefined}
                            >
                                {item.num && <span className={styles.navNum} aria-hidden="true">{item.num}</span>}
                                <span className={styles.navLabel}>{item.label}</span>
                                {/* いま開いている章に垂れるしおり */}
                                {current && <span className={styles.ribbon} aria-hidden="true" />}
                            </Link>
                        </li>
                    );
                })}
            </ul>

            <button
                type="button"
                className={`${styles.quickToggle} ${isQuickOpen ? styles.quickToggleOpen : ''}`.trim()}
                onClick={() => setIsQuickOpen((prev) => !prev)}
                aria-expanded={isQuickOpen}
                aria-controls="quick-access-panel"
                aria-label={isQuickOpen ? '目次を閉じる' : '目次を開く'}
            >
                <span className={styles.quickToggleIcon} aria-hidden="true">
                    <span className={`${styles.quickLine} ${styles.quickLine1}`} />
                    <span className={`${styles.quickLine} ${styles.quickLine2}`} />
                    <span className={`${styles.quickLine} ${styles.quickLine3}`} />
                </span>
            </button>

            <div
                id="quick-access-panel"
                className={`${styles.quickPanel} ${isQuickOpen ? styles.quickPanelOpen : ''}`.trim()}
            >
                <p className={styles.quickTitle}>Contents</p>
                {NAV_ITEMS.map((item) => {
                    const current = isCurrentPath(pathname, item.href);
                    const activeClass = current ? styles.quickLinkActive : '';
                    return (
                        <Link
                            key={`quick-${item.href}`}
                            href={item.href}
                            className={`${styles.quickLink} ${activeClass}`.trim()}
                            aria-current={current ? 'page' : undefined}
                            onClick={() => setIsQuickOpen(false)}
                        >
                            <span className={styles.quickNum} aria-hidden="true">{item.num || '—'}</span>
                            <span className={styles.quickLabel}>{item.label}</span>
                            {current && <span className={styles.quickRibbon} aria-hidden="true" />}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
