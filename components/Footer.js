import styles from './Footer.module.css';

/** 奥付。本の最後に置く、刊記の一枚 */
export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className="container">
                <span className={styles.rule} aria-hidden="true" />
                <p className={styles.name}>Tobenaitsuru</p>
                <p className={styles.copy}>
                    &copy; {new Date().getFullYear()} Tobenaitsuru. All rights reserved.
                </p>
            </div>
        </footer>
    );
}
