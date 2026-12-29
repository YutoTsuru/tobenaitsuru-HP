'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './BookOpening.module.css';

/*
 * 演出の長さは CSS だけが持っている。ここの定数は animationend を取りこぼしたとき
 * （タブが裏に回っていた、アニメーションを切っている等）の保険にしか使わない。
 * CSS 側の合計 1.92 秒に対して少し余裕を持たせてある。
 */
const FALLBACK_MS = 2300;
const SKIP_FALLBACK_MS = 500;
// 同じセッションで二度目以降は、短い溶暗だけにする
const REVISIT_FALLBACK_MS = 600;

// 取り出される一冊が棚のどこにいるか（0 始まり）
const PICKED_INDEX = 4;

/*
 * 棚に並ぶ背表紙の色。古い本の背に使われてきた、沈んだ色だけを並べる。
 * 乱数は使わない。サーバーとクライアントで食い違うため。
 */
const SPINE_COLORS = [
    '#2d4257', '#9e2a21', '#8a6a2f', '#1b3a5c', '#0d2340',
    '#6d2f2c', '#55606b', '#a08a63', '#223548',
];

/*
 * 幅と高さは index から少しずつずらして、並びを単調にしない。
 * この計算を CSS 側でやろうとすると剰余が要る。calc() に剰余演算子はなく、
 * mod() も対応が新しいので、ここで数にしてから変数として渡す。
 */
const SHELF_SPINES = SPINE_COLORS.map((color, index) => ({
    index,
    color,
    width: 26 + (index % 3) * 8,
    height: 74 + (index % 4) * 7,
}));

/**
 * 起動演出。本棚から一冊を抜き出し、表紙を見せてから開く。
 *
 * 画像は鶴のマーク一枚だけで、棚も本も CSS のグラデーションで描く。
 * 動かすのは transform と opacity に限っているので、レイアウトの再計算は起きない。
 */
export default function BookOpening() {
    const pathname = usePathname();
    // 管理画面では演出を挟まない
    const disabled = Boolean(pathname && pathname.startsWith('/admin'));
    const [open, setOpen] = useState(true);
    const [skipping, setSkipping] = useState(false);
    // 溶暗が始まったか。始まった後のスキップは画面を巻き戻すので受け付けない
    const leaving = useRef(false);

    // 演出中はスクロールを止める
    useEffect(() => {
        if (!open || disabled) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [open, disabled]);

    /*
     * 保険のタイマー。ハイドレーションが遅れても演出の終わりから離れないよう、
     * マウント時刻ではなくページ読み込みからの経過で残り時間を測る。
     * 二度目以降かどうかは <html> の印を見る。これは layout の先読みスクリプトが
     * 描画前に付けているので、CSS と判断がずれない。
     */
    useEffect(() => {
        if (!open || disabled) return undefined;
        const revisited = document.documentElement.dataset.bookOpened === '1';
        let remaining;
        if (skipping) {
            remaining = SKIP_FALLBACK_MS;
        } else if (revisited) {
            remaining = REVISIT_FALLBACK_MS;
        } else {
            remaining = Math.max(0, FALLBACK_MS - performance.now());
        }
        const id = setTimeout(() => setOpen(false), remaining);
        return () => clearTimeout(id);
    }, [open, skipping, disabled]);

    // クリック・キー操作でスキップ
    useEffect(() => {
        if (!open || skipping || disabled) return undefined;
        const skip = () => {
            if (leaving.current) return;
            setSkipping(true);
        };
        window.addEventListener('pointerdown', skip);
        window.addEventListener('keydown', skip);
        return () => {
            window.removeEventListener('pointerdown', skip);
            window.removeEventListener('keydown', skip);
        };
    }, [open, skipping, disabled]);

    // 本や背表紙のアニメーションも上がってくるので、覆い自身の分だけを見る
    const handleAnimationStart = useCallback((event) => {
        if (event.target !== event.currentTarget) return;
        leaving.current = true;
    }, []);

    const handleAnimationEnd = useCallback((event) => {
        if (event.target !== event.currentTarget) return;
        setOpen(false);
    }, []);

    if (!open || disabled) return null;

    return (
        <div
            className={`${styles.overlay}${skipping ? ` ${styles.skipping}` : ''}`}
            role="presentation"
            aria-hidden="true"
            onAnimationStart={handleAnimationStart}
            onAnimationEnd={handleAnimationEnd}
        >
            <div className={styles.stage}>
                <div className={styles.shelf}>
                    {SHELF_SPINES.map((spine) => (
                        <span
                            key={spine.index}
                            className={`${styles.spine}${spine.index === PICKED_INDEX ? ` ${styles.spineGap}` : ''}`}
                            style={{
                                '--spine-width': `${spine.width}px`,
                                '--spine-height': `${spine.height}%`,
                                '--spine-color': spine.color,
                            }}
                        />
                    ))}
                    <span className={styles.shelfBoard} />
                </div>

                <div className={styles.book}>
                    {/*
                     * 厚みは本物の箱として組む。裏表紙を奥へ下げ、背・小口・地の
                     * 三面を立てる。平面を重ねただけだと、棚から斜めに抜ける間も
                     * 正面を向いたあとも、板きれにしか見えない。
                     */}
                    <span className={styles.boardBack} />
                    <span className={styles.edgeSpine} />
                    <span className={styles.edgeFore} />
                    <span className={styles.edgeHead} />
                    <span className={styles.edgeTail} />
                    {/* 開いたときに覗く中身。表紙より奥に置く */}
                    <span className={styles.leaves} />
                    <span className={styles.cover}>
                        <span className={styles.coverSpine} />
                        <span className={styles.coverFrame}>
                            <span className={styles.crane}>
                                <Image
                                    src="/assets/logo.png"
                                    alt=""
                                    width={112}
                                    height={112}
                                    priority
                                    className={styles.craneImage}
                                />
                            </span>
                            <span className={styles.coverName}>Tobenaitsuru</span>
                            <span className={styles.coverRule} />
                            <span className={styles.coverSub}>Portfolio</span>
                        </span>
                    </span>
                </div>
            </div>
        </div>
    );
}
