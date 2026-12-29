import Gear from './Gear';
import styles from './BackgroundGears.module.css';

/*
 * 地の歯車。紙の向こうで機械が回っている気配だけを出す。
 *
 * 以前は大小 6 つを重ねていたが、画面に出ている間ずっと合成し直されるので、
 * スクロールのなめらかさを削っていた。いまは 3 つに絞り、
 * 周期も長くして、目に留まらない速さにしてある。色はマークの歯車と同じ鉄色。
 * 位置と大きさは CSS 側に持たせる（インラインの style だと媒体ごとの調整ができない）。
 * 大きさは各ラッパーが --gear-size で渡す。
 */
export default function BackgroundGears() {
    return (
        <div className={styles.container} aria-hidden="true">
            <div className={styles.topRight}>
                <Gear size="var(--gear-size)" color="var(--c-gear-copper)" duration={150} reverse />
            </div>
            <div className={styles.rightMiddle}>
                <Gear size="var(--gear-size)" color="var(--c-gear-color)" duration={90} />
            </div>
            <div className={styles.bottomLeft}>
                <Gear size="var(--gear-size)" color="var(--c-gear-copper)" duration={120} />
            </div>
        </div>
    );
}
