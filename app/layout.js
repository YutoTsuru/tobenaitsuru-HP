import Image from 'next/image';
import './globals.css';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';

import BackgroundGears from '../components/BackgroundGears';
import BookOpening from '../components/BookOpening';
import PageTurn from '../components/PageTurn';

export const metadata = {
  title: 'Tobenaitsuru Portfolio',
  description: 'Thinking, Designing, Making - Portfolio of Tobenaitsuru',
};

/*
 * 同じセッションで二度目以降かどうかを、描画が始まる前に <html> へ印として付ける。
 * これを React の状態でやると、サーバー側では判断できないぶん一瞬だけ
 * 本が組み上がる様子が見えてしまう。印さえ先にあれば CSS だけで切り替わる。
 *
 * ただし扉（トップ）だけは別扱いで、読み込み直すたびに本棚から出すところを見せる。
 * 中のページへは next/link で移るので覆い自体が組み直されず、ここを通るのは
 * 読み込み直したときと、外から直に入ってきたときだけになる。
 */
const BOOK_OPENED_FLAG = `try{
  if (location.pathname !== '/' && sessionStorage.getItem('tnt-book-opened')) {
    document.documentElement.dataset.bookOpened = '1';
  }
  sessionStorage.setItem('tnt-book-opened', '1');
} catch (e) {}`;

export default function RootLayout({ children }) {
  return (
    /*
     * 先読みスクリプトが <html> に印を付けるので、サーバーが返した属性と
     * ハイドレーション時の属性が必ず食い違う。これは意図した差なので黙らせる。
     * suppressHydrationWarning はこの要素自身の属性にしか効かず、
     * 中身の食い違いは今までどおり警告される。
     */
    <html lang="ja" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: BOOK_OPENED_FLAG }} />
        <BookOpening />
        <PageTurn />
        <BackgroundGears />
        {/* 本の柱（ランニングヘッド）。綴じの上にいつも出ている一行 */}
        <header className="site-header">
          <div className="container header-container">
            <div className="logo">
              <a href="/" className="logo-link">
                <Image
                  src="/assets/logo.png"
                  alt="Tobenaitsuru Logo"
                  width={72}
                  height={72}
                  className="logo-mark"
                />
                <span className="logo-name">Tobenaitsuru</span>
              </a>
            </div>
            <Navigation />
          </div>
        </header>
        <main className="site-main">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
