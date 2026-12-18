'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './PageTurn.module.css';

/*
 * 紙がめくれている時間の下限と上限。
 *
 * 下限は「めくった」と感じられる最短。これより早く次のページが来ても、
 * ここまでは覆いを残す。上限はデータ取得が遅れたときの逃げ道で、
 * 次のページが来なくても必ず覆いを外す。
 */
const MIN_MS = 420;
const MAX_MS = 1200;
// 最後の一枚が倒れきるまでの余韻。CSS の退場と合わせてある
const EXIT_MS = 180;

/** 新しいタブで開く・修飾キー付きなど、ページ遷移にならないクリックを外す */
function isPageNavigation(event, anchor) {
    if (event.defaultPrevented) return false;
    if (event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.target && anchor.target !== '_self') return false;
    if (anchor.hasAttribute('download')) return false;
    if (anchor.origin !== window.location.origin) return false;

    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('#')) return false;
    // 同じページの中での移動（アンカーやクエリだけの違い）はめくらない
    if (anchor.pathname === window.location.pathname) return false;
    // 管理画面は本ではない
    if (anchor.pathname.startsWith('/admin')) return false;
    return true;
}

/**
 * ページ間の移動を、紙を三枚めくる動きに見せる覆い。
 *
 * リンクを止めはしない。クリックはそのまま Next.js に渡し、覆いは上に被せるだけ。
 * 遷移が速ければ下限まで、遅ければ上限で必ず外れる。
 */
export default function PageTurn() {
    const pathname = usePathname();
    const [turning, setTurning] = useState(false);
    const [leaving, setLeaving] = useState(false);
    // めくり始めた時刻。下限ぶん残すために使う
    const startedAt = useRef(0);
    // 覆いを出した時点のパス。ここから変わったら到着したとみなす
    const fromPath = useRef(null);

    const stop = useCallback(() => {
        setLeaving(true);
        fromPath.current = null;
    }, []);

    // リンクのクリックを拾う。capture で取るのは Next.js が遷移を始める前に出したいため
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const onClick = (event) => {
            const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
            if (!anchor || !isPageNavigation(event, anchor)) return;
            if (window.location.pathname.startsWith('/admin')) return;

            startedAt.current = performance.now();
            fromPath.current = window.location.pathname;
            setLeaving(false);
            setTurning(true);
        };

        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, []);

    // 次のページが来たら、下限ぶんだけ残してから外す
    useEffect(() => {
        if (!turning || leaving) return undefined;
        if (fromPath.current === null || pathname === fromPath.current) return undefined;

        const elapsed = performance.now() - startedAt.current;
        const id = setTimeout(stop, Math.max(0, MIN_MS - elapsed));
        return () => clearTimeout(id);
    }, [turning, leaving, pathname, stop]);

    // 上限。次のページが来なくても必ず外す
    useEffect(() => {
        if (!turning || leaving) return undefined;
        const elapsed = performance.now() - startedAt.current;
        const id = setTimeout(stop, Math.max(0, MAX_MS - elapsed));
        return () => clearTimeout(id);
    }, [turning, leaving, stop]);

    // 退場しきったら本当に消す
    useEffect(() => {
        if (!leaving) return undefined;
        const id = setTimeout(() => {
            setTurning(false);
            setLeaving(false);
        }, EXIT_MS);
        return () => clearTimeout(id);
    }, [leaving]);

    if (!turning) return null;

    return (
        <div
            className={`${styles.overlay}${leaving ? ` ${styles.leaving}` : ''}`}
            role="presentation"
            aria-hidden="true"
        >
            <span className={styles.spine} />
            <span className={`${styles.sheet} ${styles.sheet1}`} />
            <span className={`${styles.sheet} ${styles.sheet2}`} />
            <span className={`${styles.sheet} ${styles.sheet3}`} />
        </div>
    );
}
