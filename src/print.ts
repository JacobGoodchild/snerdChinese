// Print area: the level list (print/index.html) and the A4 sheets (print/sheet.html?level=1).
// Each level's words live in public/data/print/hsk<N>.json; levels.json lists what's available.
import './style.css';
import './print.css';

type PrintWord = { no: number; word: string; pinyin: string; translation: string };
type PrintLevel = { level: number; title: string; words: number; file: string };

const DATA = import.meta.env.BASE_URL + 'data/print/';
const ROWS_PER_PAGE = 50;

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

async function getJSON<T>(file: string): Promise<T> {
  const res = await fetch(DATA + file);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return res.json();
}

async function renderHome(list: HTMLElement) {
  const levels = await getJSON<PrintLevel[]>('levels.json');
  list.innerHTML = levels
    .map((l) => {
      const pages = Math.ceil(l.words / ROWS_PER_PAGE);
      return `<li><a href="sheet.html?level=${l.level}"><span class="lvl">${esc(l.title)}</span><span class="info">${l.words} words · ${pages} A4 pages</span></a></li>`;
    })
    .join('');
}

async function renderSheets(root: HTMLElement) {
  const n = Number(new URLSearchParams(location.search).get('level') || '1');
  const levels = await getJSON<PrintLevel[]>('levels.json');
  const lvl = levels.find((l) => l.level === n);
  if (!lvl) {
    root.innerHTML = `<p class="none">No print sheet for that level yet. <a href="./">See available levels</a>.</p>`;
    return;
  }
  const { words } = await getJSON<{ words: PrintWord[] }>(lvl.file);
  document.title = `${lvl.title} Vocabulary · print · snerdChinese`;
  const pages: string[] = [];
  for (let i = 0; i < words.length; i += ROWS_PER_PAGE) {
    const chunk = words.slice(i, i + ROWS_PER_PAGE);
    const first = chunk[0].no;
    const last = chunk[chunk.length - 1].no;
    const rows = chunk
      .map(
        (w) =>
          `<tr><td class="s-no">${w.no}</td><td class="s-zh" lang="zh-CN">${esc(w.word)}</td><td class="s-py">${esc(w.pinyin)}</td><td class="s-tr">${esc(w.translation)}</td></tr>`,
      )
      .join('');
    pages.push(`<section class="sheet">
  <h1>${esc(lvl.title)} Vocabulary (${first}–${last})</h1>
  <table>
    <colgroup><col class="c-no" /><col class="c-zh" /><col class="c-py" /><col class="c-tr" /></colgroup>
    <thead><tr><th>No.</th><th>Word</th><th>Pinyin</th><th>Translation</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</section>`);
  }
  root.innerHTML = pages.join('');
  const info = document.getElementById('sheetInfo');
  if (info) info.textContent = `${lvl.title} · ${words.length} words · ${pages.length} pages`;
  document.body.dataset.ready = '1';
}

const levelList = document.getElementById('levelList');
const sheets = document.getElementById('sheets');
document.getElementById('printBtn')?.addEventListener('click', () => window.print());

(levelList ? renderHome(levelList) : sheets ? renderSheets(sheets) : Promise.resolve()).catch((e) => {
  const target = levelList || sheets;
  if (target) target.innerHTML = `<p class="none">Couldn't load the word list (${esc(String(e.message || e))}).</p>`;
});
