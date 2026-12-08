import type { PhraseEntry } from '../types';
import { DAILY_PHRASES, PHRASE_ENTRIES } from '../data/curriculum';

export const APP_LINKS = {
  repoUrl: 'https://github.com/paoh50311/khai-pao-chinese',
  releasesLatestUrl: 'https://github.com/paoh50311/khai-pao-chinese/releases/latest',
  facebookUrl: 'https://www.facebook.com/share/1F6WQShpdN/',
  email: 'htunofficial9@gmail.com',
  appTitle: 'Khai Pao · တရုတ်စကား (ပအိုဝ်ႏ - မြန်မာ)',
  version: 'v1.0.2',
};

interface NativeAndroidShareBridge {
  share?: (title: string, text: string) => void;
}

function getNativeAndroidShare(): NativeAndroidShareBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { AndroidShare?: NativeAndroidShareBridge }).AndroidShare;
  return bridge && typeof bridge.share === 'function' ? bridge : null;
}

export function getAppShareMessage(): string {
  return [
    '🐼 Khai Pao · တရုတ်စကား (ပအိုဝ်ႏ - မြန်မာ)',
    'ပအိုဝ်ႏအငဝ်းထန်ႏ နှင့် မြန်မာအသံထွက် နှစ်ဘာသာဖြင့် တရုတ်စကား အော့ဖ်လိုင်း လေ့လာရန် ဆော့ဝဲ (ဖန်ဆင်ꩻသား · ခွန်အေးထွန်း)',
    `📲 APK ဒေါင်းလုဒ်: ${APP_LINKS.releasesLatestUrl}`,
  ].join('\n');
}

export function formatPhraseShareText(phrase: PhraseEntry): string {
  return [
    `🇨🇳 ${phrase.chinese.simplified} (${phrase.chinese.pinyin})`,
    `• ပအိုဝ်ႏအငဝ်းထန်ႏ: ${phrase.pronunciation.pao}`,
    `• မြန်မာအသံထွက်: ${phrase.pronunciation.burmese}`,
    `• ပအိုဝ်ႏ: ${phrase.meaning.pao}`,
    `• မြန်မာ: ${phrase.meaning.burmese}`,
    '— Khai Pao · တရုတ်စကား',
  ].join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}

export async function shareContent(payload: {
  title: string;
  text: string;
  url?: string;
}): Promise<'shared' | 'copied' | 'failed'> {
  const combinedText =
    payload.url && !payload.text.includes(payload.url)
      ? `${payload.text}\n${payload.url}`
      : payload.text;

  // 1. Native Android APK share sheet bridge
  const nativeShare = getNativeAndroidShare();
  if (nativeShare?.share) {
    try {
      nativeShare.share(payload.title, combinedText);
      return 'shared';
    } catch {
      // Fall through to web share / clipboard
    }
  }

  // 2. Web Share API (mobile browsers & supported desktops)
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: payload.url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
      // Fall through to clipboard copy when blocked in embedded iframes
    }
  }

  // 3. Clipboard fallback
  const copied = await copyToClipboard(combinedText);
  return copied ? 'copied' : 'failed';
}

function triggerBlobDownload(content: string, mimeType: string, filename: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function escapeCsvCell(value: string): string {
  const v = value ?? '';
  if (v.includes('"') || v.includes(',') || v.includes('\n') || v.includes('\r')) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

function escapeHtml(value: string): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadPhrasebookJson(customPhrases: PhraseEntry[] = []) {
  const payload = {
    app: APP_LINKS.appTitle,
    version: APP_LINKS.version,
    creator: 'ခွန်အေးထွန်း',
    contact: { email: APP_LINKS.email, facebook: APP_LINKS.facebookUrl },
    exportedAt: new Date().toISOString(),
    counts: {
      words: PHRASE_ENTRIES.length,
      conversations: DAILY_PHRASES.length,
      custom: customPhrases.length,
    },
    words: PHRASE_ENTRIES,
    conversations: DAILY_PHRASES,
    customPhrases,
  };
  triggerBlobDownload(
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8',
    `khai-pao-chinese-phrasebook-${APP_LINKS.version}.json`,
  );
}

export function downloadPhrasebookCsv(customPhrases: PhraseEntry[] = []) {
  const header = [
    'type',
    'category',
    'hsk_level',
    'chinese',
    'pinyin',
    'pao_pronunciation',
    'burmese_pronunciation',
    'pao_text',
    'burmese_text',
    'english',
  ];
  const rows: string[][] = [header];
  const addRows = (type: string, list: PhraseEntry[]) => {
    for (const p of list) {
      rows.push([
        type,
        p.category,
        String(p.hskLevel),
        p.chinese.simplified,
        p.chinese.pinyin,
        p.pronunciation.pao,
        p.pronunciation.burmese,
        p.meaning.pao,
        p.meaning.burmese,
        p.meaning.english,
      ]);
    }
  };
  addRows('word', PHRASE_ENTRIES);
  addRows('conversation', DAILY_PHRASES);
  addRows('custom', customPhrases);

  const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  triggerBlobDownload(
    csv,
    'text/csv;charset=utf-8',
    `khai-pao-chinese-phrasebook-${APP_LINKS.version}.csv`,
  );
}

export function downloadOfflineHtmlBook(customPhrases: PhraseEntry[] = []) {
  const all = [
    ...customPhrases.map((p) => ({ ...p, _kind: 'သိမ်းထားသည်' })),
    ...DAILY_PHRASES.map((p) => ({ ...p, _kind: 'စကားပြော' })),
    ...PHRASE_ENTRIES.map((p) => ({ ...p, _kind: 'စကားလုံး' })),
  ];

  const cardsHtml = all
    .map(
      (p) => `<article class="card" data-q="${escapeHtml(
        `${p.chinese.simplified} ${p.chinese.pinyin} ${p.pronunciation.pao} ${p.pronunciation.burmese} ${p.meaning.pao} ${p.meaning.burmese} ${p.meaning.english} ${p.category}`.toLowerCase(),
      )}">
  <div class="row">
    <div>
      <div class="zh">${escapeHtml(p.chinese.simplified)}</div>
      <div class="py">${escapeHtml(p.chinese.pinyin)} · <span>${escapeHtml(p._kind)}</span></div>
    </div>
    <button type="button" class="spk" onclick="speakZh('${escapeHtml(p.chinese.simplified).replace(/'/g, "\\'")}')">🔊</button>
  </div>
  <div class="pron pao"><b>ပအိုဝ်ႏအငဝ်းထန်ႏ:</b> ${escapeHtml(p.pronunciation.pao)}</div>
  <div class="pron my"><b>မြန်မာအသံထွက်:</b> ${escapeHtml(p.pronunciation.burmese)}</div>
  <div class="mean"><b>ပအိုဝ်ႏ:</b> ${escapeHtml(p.meaning.pao)}<br/><b>မြန်မာ:</b> ${escapeHtml(p.meaning.burmese)}</div>
</article>`,
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="my">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escapeHtml(APP_LINKS.appTitle)} — Offline Book</title>
<style>
:root{--bg:#FDFBF7;--card:#FFFFFF;--border:#E8DFD3;--ink:#2A211B;--muted:#786A5F;--pao:#0F766E;--my:#B45309;--chip:#FFF7E8}
html.dark{--bg:#161210;--card:#221C18;--border:#3A3029;--ink:#F5EFE7;--muted:#A99D91;--pao:#5EEAD4;--my:#FBBF24;--chip:#362815}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Padauk","Noto Sans Myanmar","Noto Sans SC",sans-serif;background:var(--bg);color:var(--ink);line-height:1.65;padding:16px}
.wrap{max-width:920px;margin:0 auto}header{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}
h1{font-size:20px;margin:0}p.sub{margin:4px 0 0;font-size:12px;color:var(--muted)}
.btn{border:1px solid var(--border);background:var(--card);color:var(--ink);padding:8px 12px;border-radius:10px;cursor:pointer;font-size:12px;font-weight:600}
input{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid var(--border);background:var(--card);color:var(--ink);font-size:14px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:14px}
.row{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px}
.zh{font-size:22px;font-weight:700}.py{font-size:12px;color:var(--muted)}
.spk{border:none;background:var(--chip);border-radius:10px;width:36px;height:36px;cursor:pointer;font-size:16px}
.pron{font-size:13px;margin:3px 0}.pao{color:var(--pao)}.my{color:var(--my)}
.mean{margin-top:8px;padding-top:8px;border-top:1px solid var(--border);font-size:13px}
footer{margin-top:20px;text-align:center;font-size:12px;color:var(--muted)}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>🐼 ${escapeHtml(APP_LINKS.appTitle)}</h1>
      <p class="sub">စုစုပေါင်း ${all.length} ခု · ဖန်ဆင်ꩻသား ခွန်အေးထွန်း (${escapeHtml(APP_LINKS.email)})</p>
    </div>
    <button type="button" class="btn" onclick="document.documentElement.classList.toggle('dark')">🌓 Light / Dark</button>
  </header>
  <input id="q" type="search" placeholder="ရှာရန် (တရုတ် / Pinyin / ပအိုဝ်ႏ / မြန်မာ)..." oninput="filterCards(this.value)"/>
  <div class="grid" id="grid">
    ${cardsHtml}
  </div>
  <footer>ပအိုဝ်ႏပေႏဖုံႏဖေႏနေးကဒါႏခယ်ႏငဝ်းငွါနဝ်ꩻ ခွေသွဥ်း(ခွန်အေးထွန်း) ဖန်ဆင်ꩻလွေꩻဖေႏတွမ်ႏဆော့ဝဲတသာသနယ်သြ။</footer>
</div>
<script>
function filterCards(v){var s=(v||'').trim().toLowerCase();document.querySelectorAll('#grid .card').forEach(function(el){el.style.display=!s||el.dataset.q.indexOf(s)!==-1?'':'none';});}
function speakZh(t){if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=0.9;window.speechSynthesis.speak(u);}
</script>
</body>
</html>`;

  triggerBlobDownload(
    html,
    'text/html;charset=utf-8',
    `khai-pao-chinese-offline-book-${APP_LINKS.version}.html`,
  );
}
