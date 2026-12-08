import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BOOK_TOPICS,
  DAILY_PHRASES,
  PHRASE_ENTRIES,
  PINYIN_SOUNDS,
  TALK_SCENARIOS,
  UNITS,
  WORD_CATEGORIES,
} from '../src/data/curriculum.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'release-assets');

fs.mkdirSync(outDir, { recursive: true });

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8')) as {
  version?: string;
};
const version = process.env.RELEASE_TAG?.trim() || `v${pkg.version || '1.0.0'}`;

// 1. Complete JSON dataset
const jsonPayload = {
  app: 'Khai Pao · တရုတ်စကား',
  version,
  exportedAt: new Date().toISOString(),
  languages: {
    source: 'zh-Hans',
    pronunciations: ['blk-MM (Pa-O / ပအိုဝ်ႏအငဝ်းထန်ႏ)', 'my-MM (Burmese / မြန်မာအသံထွက်)', 'pinyin'],
    translations: ['blk-MM (Pa-O / ပအိုဝ်ႏစာ)', 'my-MM (Burmese / မြန်မာစာ)', 'en'],
  },
  counts: {
    units: UNITS.length,
    wordCategories: WORD_CATEGORIES.length,
    vocabulary: PHRASE_ENTRIES.length,
    conversations: DAILY_PHRASES.length,
    aiScenarios: TALK_SCENARIOS.length,
    pinyinSounds: PINYIN_SOUNDS.length,
  },
  topics: BOOK_TOPICS,
  wordCategories: WORD_CATEGORIES,
  vocabulary: PHRASE_ENTRIES,
  conversations: DAILY_PHRASES,
  pinyin: PINYIN_SOUNDS,
};

fs.writeFileSync(
  path.join(outDir, 'khai-pao-chinese-phrasebook.json'),
  JSON.stringify(jsonPayload, null, 2),
  'utf8',
);

// 2. Excel / Google Sheets UTF-8 BOM CSV
const escCsv = (value: string) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const csvRows = [
  [
    'Type',
    'Category',
    'HSK',
    'Chinese (Simplified)',
    'Chinese (Traditional)',
    'Pinyin',
    "Pa'O Pronunciation (ပအိုဝ်ႏအငဝ်းထန်ႏ)",
    'Burmese Pronunciation (မြန်မာအသံထွက်)',
    "Pa'O Meaning (ပအိုဝ်ႏစာ)",
    'Burmese Meaning (မြန်မာစာ)',
    'English',
  ]
    .map(escCsv)
    .join(','),
  ...PHRASE_ENTRIES.map((p) =>
    [
      'word',
      p.category,
      String(p.hskLevel),
      p.chinese.simplified,
      p.chinese.traditional ?? p.chinese.simplified,
      p.chinese.pinyin,
      p.pronunciation.pao,
      p.pronunciation.burmese,
      p.meaning.pao,
      p.meaning.burmese,
      p.meaning.english,
    ]
      .map(escCsv)
      .join(','),
  ),
  ...DAILY_PHRASES.map((p) =>
    [
      'conversation',
      p.category,
      String(p.hskLevel),
      p.chinese.simplified,
      p.chinese.traditional ?? p.chinese.simplified,
      p.chinese.pinyin,
      p.pronunciation.pao,
      p.pronunciation.burmese,
      p.meaning.pao,
      p.meaning.burmese,
      p.meaning.english,
    ]
      .map(escCsv)
      .join(','),
  ),
];

fs.writeFileSync(
  path.join(outDir, 'khai-pao-chinese-phrasebook.csv'),
  '\uFEFF' + csvRows.join('\n'),
  'utf8',
);

// 3. Standalone Zero-Install Single-File Offline HTML Phrasebook
const embeddedData = JSON.stringify({
  version,
  topics: [
    { id: 'all', label: { pao: 'ကားကအဝ်ႏ', my: 'အရာအားလုံး' } },
    { id: 'work_all', label: { pao: 'ထာꩻမာꩻ', my: 'အလုပ်' } },
    { id: 'food_all', label: { pao: 'အံႏအွꩻ', my: 'စားသောက်' } },
    { id: 'shop_all', label: { pao: 'ဖြေꩻစာ', my: 'ရောင်းဝယ်' } },
    { id: 'health_emergency', label: { pao: 'တသီႏယုံႏ', my: 'ဆေးရုံဆေးခန်း' } },
    ...BOOK_TOPICS.filter((t) => t.id !== 'all' && t.id !== 'health_emergency'),
  ],
  items: [
    ...DAILY_PHRASES.map((p) => ({
      kind: 'sentence',
      category: p.category,
      hsk: p.hskLevel,
      zh: p.chinese.simplified,
      py: p.chinese.pinyin,
      pp: p.pronunciation.pao,
      bp: p.pronunciation.burmese,
      pm: p.meaning.pao,
      bm: p.meaning.burmese,
      en: p.meaning.english,
      syl: p.syllables.map((s) => ({ h: s.hanzi, p: s.paoPron, b: s.burmesePron })),
    })),
    ...PHRASE_ENTRIES.map((p) => ({
      kind: 'word',
      category: p.category,
      hsk: p.hskLevel,
      zh: p.chinese.simplified,
      py: p.chinese.pinyin,
      pp: p.pronunciation.pao,
      bp: p.pronunciation.burmese,
      pm: p.meaning.pao,
      bm: p.meaning.burmese,
      en: p.meaning.english,
      syl: p.syllables.map((s) => ({ h: s.hanzi, p: s.paoPron, b: s.burmesePron })),
    })),
  ],
}).replace(/</g, '\\u003c');

const offlineHtml = `<!doctype html>
<html lang="my">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Khai Pao · တရုတ်စကား Offline Book (${version})</title>
  <style>
    :root { --bg:#FDFBF7; --card:#FFFFFF; --ink:#231B16; --muted:#786A5F; --line:#E8DFD3; --amber:#F59E2D; --pao:#0F766E; --my:#B45309; }
    * { box-sizing:border-box; }
    body { margin:0; font-family: "Padauk","Noto Sans Myanmar","Pyidaungsu",system-ui,sans-serif; background:var(--bg); color:var(--ink); }
    header { position:sticky; top:0; z-index:10; background:#231B16; color:#FDFBF7; padding:14px 16px; border-bottom:3px solid var(--amber); }
    .wrap { max-width:980px; margin:0 auto; }
    .top { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
    h1 { margin:0; font-size:18px; }
    .sub { font-size:12px; color:#D9CFC2; margin-top:2px; }
    .seg { display:flex; gap:4px; background:rgba(255,255,255,.12); padding:3px; border-radius:10px; }
    .seg button { border:0; background:transparent; color:#F5EFE6; padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer; font-family:inherit; }
    .seg button.active { background:var(--amber); color:#231B16; font-weight:700; }
    main { padding:16px; }
    .controls { display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:12px; }
    input { flex:1; min-width:220px; padding:10px 14px; border-radius:12px; border:1.5px solid var(--line); font-size:14px; font-family:inherit; background:#fff; color:var(--ink); }
    input:focus { outline:none; border-color:var(--amber); }
    .count { font-size:12px; color:var(--muted); font-weight:600; }
    .topics { display:flex; gap:6px; overflow-x:auto; padding-bottom:8px; margin-bottom:14px; }
    .topics button { border:1px solid var(--line); background:#fff; color:#4A3F37; padding:6px 12px; border-radius:10px; font-size:12px; white-space:nowrap; cursor:pointer; font-family:inherit; }
    .topics button.active { background:#231B16; color:#fff; border-color:#231B16; font-weight:700; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:12px; }
    .card { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:14px; display:flex; flex-direction:column; gap:8px; }
    .row { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; }
    .zh { font-size:22px; font-weight:700; font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif; }
    .py { font-size:12px; color:var(--muted); }
    .speak { border:1px solid #F2CF9B; background:#FFF7E8; color:#B45309; border-radius:10px; padding:6px 10px; font-size:12px; cursor:pointer; font-weight:600; }
    .speak:active { transform:scale(.96); }
    .pron { font-size:13px; line-height:1.6; }
    .pao { color:var(--pao); font-weight:600; }
    .my { color:var(--my); font-weight:600; }
    .mean { border-top:1px solid #F2ECE3; padding-top:8px; font-size:14px; line-height:1.55; }
    .en { font-size:11px; color:var(--muted); margin-top:2px; }
    .syls { display:flex; flex-wrap:wrap; gap:5px; }
    .syl { border:0; background:#FAF6F0; border-radius:8px; padding:3px 7px; font-size:11px; cursor:pointer; font-family:inherit; color:var(--ink); }
    .syl:hover { background:#FFF2D6; }
    .kind { font-size:10px; color:var(--muted); text-transform:uppercase; letter-spacing:.04em; }
    footer { text-align:center; padding:24px 16px 36px; font-size:12px; color:var(--muted); }
  </style>
</head>
<body>
  <header>
    <div class="wrap top">
      <div>
        <h1>Khai Pao · တရုတ်စကား (Offline Phrasebook)</h1>
        <div class="sub">ခယ်ႏစကား · ပအိုဝ်ႏအငဝ်းထန်ႏ · မြန်မာအသံထွက် · ${version}</div>
      </div>
      <div class="seg" id="langSeg">
        <button type="button" data-mode="both" class="active">နီမျိုꩻလို့ / ၂ မျိုးလုံး</button>
        <button type="button" data-mode="pao">ပအိုဝ်ႏ</button>
        <button type="button" data-mode="burmese">မြန်မာ</button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <div class="controls">
      <input id="search" type="search" placeholder="တရုတ် / Pinyin / ပအိုဝ်ႏ / မြန်မာ / English ဖြင့် ရှာပါ..." />
      <div class="seg" id="kindSeg" style="background:#EFE7DB;">
        <button type="button" data-kind="all" class="active" style="color:#231B16;">အားလုံး</button>
        <button type="button" data-kind="sentence" style="color:#231B16;">စကားစု</button>
        <button type="button" data-kind="word" style="color:#231B16;">စကားလုံး</button>
      </div>
      <span class="count" id="count"></span>
    </div>
    <div class="topics" id="topics"></div>
    <div class="grid" id="grid"></div>
  </main>
  <footer>
    <div class="wrap" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px;text-align:left;max-width:760px;margin:0 auto 14px;line-height:1.8;">
      <div style="font-weight:700;color:var(--ink);margin-bottom:6px;">အကြောင်း · ဆော့ဝဲခရာႏ (ခွန်အေးထွန်း)</div>
      <div style="color:#3C322B;font-size:13px;">ပအိုဝ်ႏပေႏဖုံႏဖေႏနေးကဒါႏခယ်ႏငဝ်းငွါနဝ်ꩻ ခွေသွဥ်း(ခွန်အေးထွန်း) ဖန်ဆင်ꩻလွေꩻဖေႏတွမ်ႏဆော့ဝဲတသာသနယ်သြ။ နမ်းချမ်ꩻသာႏသꩻချမ်ꩻသာႏသွော့ဝင်ꩻပငါပရာꩻ ကားကအဝ်ႏကေꩻဇူꩻတင်ႏငါႏသြ။</div>
      <div style="margin-top:10px;padding-top:10px;border-top:1px solid #F2ECE3;display:flex;gap:14px;flex-wrap:wrap;font-size:12px;">
        <span><strong>ဆက်သွယ်ရန်:</strong> <a href="mailto:htunofficial9@gmail.com" style="color:#B45309;">htunofficial9@gmail.com</a></span>
        <a href="https://www.facebook.com/share/1F6WQShpdN/" target="_blank" rel="noopener noreferrer" style="color:#1877F2;font-weight:600;">Facebook ↗</a>
      </div>
    </div>
    Khai Pao · တရုတ်စကား · ${PHRASE_ENTRIES.length} words &amp; ${DAILY_PHRASES.length} conversations · Works 100% Offline
  </footer>
  <script id="book-data" type="application/json">${embeddedData}</script>
  <script>
    const DATA = JSON.parse(document.getElementById('book-data').textContent);
    let mode = 'both';
    let kind = 'all';
    let topic = 'all';
    let query = '';

    function speak(text, slow) {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = slow ? 0.65 : 0.92;
      window.speechSynthesis.speak(u);
    }

    function renderTopics() {
      const el = document.getElementById('topics');
      el.replaceChildren();
      DATA.topics.forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = mode === 'pao' ? t.label.pao : t.label.my;
        if (t.id === topic) b.className = 'active';
        b.onclick = () => { topic = t.id; renderTopics(); renderGrid(); };
        el.appendChild(b);
      });
    }

    function matchesTopic(item) {
      if (topic === 'all') return true;
      if (topic === 'work_all') {
        return ['work_interview','work_daily','work_salary','work_safety','work_extra','work_basics','work_team','salary'].includes(item.category);
      }
      if (topic === 'food_all') {
        return ['food_dining','daily_food','food','dining'].includes(item.category);
      }
      if (topic === 'shop_all') {
        return ['daily_shopping','shopping','banking_phone'].includes(item.category);
      }
      if (topic === 'daily_greeting') {
        return ['greeting','daily_greeting','daily_food','daily_intro','apology','family','country','intro','pets','food'].includes(item.category);
      }
      if (topic === 'travel_transport') return item.category === 'travel_transport' || item.category === 'travel';
      if (topic === 'health_emergency') return item.category === 'health_emergency' || item.category === 'health';
      if (topic === 'food_dining') return item.category === 'food_dining' || item.category === 'dining';
      if (topic === 'housing_living') return item.category === 'housing_living' || item.category === 'living';
      if (topic === 'social_feelings') return item.category === 'social_feelings' || item.category === 'social';
      if (topic === 'work_daily') return item.category === 'work_daily' || item.category === 'work_basics' || item.category === 'work_team';
      if (topic === 'work_salary') return item.category === 'work_salary' || item.category === 'salary';
      if (topic === 'daily_shopping') return item.category === 'daily_shopping' || item.category === 'shopping';
      return item.category === topic;
    }

    function renderGrid() {
      const q = query.trim().toLowerCase();
      const list = DATA.items.filter((it) => {
        if (kind !== 'all' && it.kind !== kind) return false;
        if (!matchesTopic(it)) return false;
        if (!q) return true;
        return (
          it.zh.includes(q) ||
          it.py.toLowerCase().includes(q) ||
          it.pp.includes(q) ||
          it.bp.includes(q) ||
          it.pm.includes(q) ||
          it.bm.includes(q) ||
          it.en.toLowerCase().includes(q)
        );
      });

      document.getElementById('count').textContent = list.length + ' / ' + DATA.items.length;
      const grid = document.getElementById('grid');
      grid.replaceChildren();

      list.forEach((it) => {
        const card = document.createElement('div');
        card.className = 'card';

        const top = document.createElement('div');
        top.className = 'row';
        const left = document.createElement('div');
        const k = document.createElement('div');
        k.className = 'kind';
        k.textContent = (it.kind === 'sentence' ? 'Conversation' : 'Word') + ' · HSK ' + it.hsk;
        const zh = document.createElement('div');
        zh.className = 'zh';
        zh.textContent = it.zh;
        const py = document.createElement('div');
        py.className = 'py';
        py.textContent = it.py;
        left.append(k, zh, py);

        const btns = document.createElement('div');
        btns.style.display = 'flex';
        btns.style.gap = '6px';
        const b1 = document.createElement('button');
        b1.type = 'button';
        b1.className = 'speak';
        b1.textContent = '▶ အသံ';
        b1.onclick = () => speak(it.zh, false);
        const b2 = document.createElement('button');
        b2.type = 'button';
        b2.className = 'speak';
        b2.textContent = '🐢';
        b2.onclick = () => speak(it.zh, true);
        btns.append(b1, b2);
        top.append(left, btns);
        card.appendChild(top);

        const pron = document.createElement('div');
        pron.className = 'pron';
        if (mode !== 'burmese') {
          const d = document.createElement('div');
          d.className = 'pao';
          d.textContent = 'ပအိုဝ်ႏ: ' + it.pp;
          pron.appendChild(d);
        }
        if (mode !== 'pao') {
          const d = document.createElement('div');
          d.className = 'my';
          d.textContent = 'မြန်မာ: ' + it.bp;
          pron.appendChild(d);
        }
        card.appendChild(pron);

        const mean = document.createElement('div');
        mean.className = 'mean';
        if (mode !== 'burmese') {
          const d = document.createElement('div');
          d.textContent = it.pm;
          mean.appendChild(d);
        }
        if (mode !== 'pao') {
          const d = document.createElement('div');
          d.textContent = it.bm;
          mean.appendChild(d);
        }
        const en = document.createElement('div');
        en.className = 'en';
        en.textContent = it.en;
        mean.appendChild(en);
        card.appendChild(mean);

        if (it.syl && it.syl.length > 0) {
          const sw = document.createElement('div');
          sw.className = 'syls';
          it.syl.forEach((s) => {
            const sb = document.createElement('button');
            sb.type = 'button';
            sb.className = 'syl';
            sb.textContent = s.h + ' (' + (mode === 'burmese' ? s.b : s.p) + ')';
            sb.onclick = () => speak(s.h, true);
            sw.appendChild(sb);
          });
          card.appendChild(sw);
        }

        grid.appendChild(card);
      });
    }

    document.getElementById('search').addEventListener('input', (e) => { query = e.target.value; renderGrid(); });
    document.querySelectorAll('#langSeg button').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.mode;
        document.querySelectorAll('#langSeg button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderTopics();
        renderGrid();
      };
    });
    document.querySelectorAll('#kindSeg button').forEach((b) => {
      b.onclick = () => {
        kind = b.dataset.kind;
        document.querySelectorAll('#kindSeg button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderGrid();
      };
    });

    renderTopics();
    renderGrid();
  </script>
</body>
</html>
`;

fs.writeFileSync(
  path.join(outDir, 'khai-pao-chinese-offline-book.html'),
  offlineHtml,
  'utf8',
);

console.log(
  `Exported ${PHRASE_ENTRIES.length} words & ${DAILY_PHRASES.length} conversations to release-assets/ (${version})`,
);
