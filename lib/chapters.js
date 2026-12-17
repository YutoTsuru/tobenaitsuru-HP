/*
 * サイトを一冊の本として扱うための、章の定義。
 *
 * ここが唯一の出どころ。目次（トップページ）、柱（ヘッダー）、各章の扉はすべて
 * この配列を読む。章を足すときも順番を入れ替えるときも、触るのはここだけにする。
 */
export const CHAPTERS = [
    { num: 'I', href: '/about', label: 'About', desc: 'Who I am', jp: 'わたしについて' },
    { num: 'II', href: '/skills', label: 'Skills', desc: 'What I can do', jp: 'できること' },
    { num: 'III', href: '/makes', label: 'Makes', desc: 'My Creations', jp: 'つくったもの' },
    { num: 'IV', href: '/contact', label: 'Contact', desc: 'Get in touch', jp: 'れんらく' },
];

/** 表紙（トップページ）。章ではないが、柱としおりでは章と同じ扱いをする */
export const COVER = { href: '/', label: 'Top', desc: 'Cover' };

/**
 * いま開いているページがどの章かを返す。表紙なら COVER、どれでもなければ null。
 * 章の中の下位ページ（/makes/xxx など）も、その章として扱う。
 */
export function findChapter(pathname) {
    if (!pathname) return null;
    if (pathname === '/') return COVER;
    return CHAPTERS.find((chapter) => pathname.startsWith(chapter.href)) || null;
}
