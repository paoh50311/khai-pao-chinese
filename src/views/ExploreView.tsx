import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Volume2,
  Turtle,
  Copy,
  Check,
  Download,
  Search,
  Trash2,
  Share2,
} from 'lucide-react';
import type { AudioEngine, LangDisplayMode, LessonNode, PhraseEntry, QuizQuestion } from '../types';
import {
  BOOK_TOPICS,
  DAILY_PHRASES,
  GREETING_JSON_EXAMPLE,
  PHRASE_ENTRIES,
  PHRASE_MAP,
  PINYIN_SOUNDS,
  SQL_SCHEMA_EXAMPLE,
  WORD_CATEGORIES,
} from '../data/curriculum';
import { UI } from '../data/uiStrings';
import { Bilingual, PronunciationLines } from '../components/BilingualLabel';
import { VocabIllustration } from '../components/VocabIllustration';
import { PrimerModal } from '../components/PrimerModal';
import { playChineseAudio } from '../utils/audio';
import { formatPhraseShareText, shareContent } from '../utils/shareDownload';
import { MENU_CATEGORY_ITEMS, matchesMenuTopic } from '../components/AppMenuDrawer';

interface ExploreViewProps {
  langMode: LangDisplayMode;
  audioEngine: AudioEngine;
  learnedVocabIds: string[];
  customPhrases: PhraseEntry[];
  navRequest?: {
    subTab: 'words' | 'pinyin' | 'book' | 'schema';
    topic: string;
    nonce: number;
  } | null;
  onDeleteCustomPhrase: (id: string) => void;
  onMarkWordsLearned: (ids: string[]) => void;
  onStartQuickQuiz: (lesson: LessonNode) => void;
  onJumpToUnit?: (unitId: string) => void;
  onNotify?: (message: string) => void;
}

type ExploreSubTab = 'words' | 'pinyin' | 'book' | 'schema';

function buildCategoryMiniQuiz(catId: string, titlePao: string, titleMy: string, wordIds: string[]): LessonNode {
  const pool = PHRASE_ENTRIES.map((p) => p.id);
  const questions: QuizQuestion[] = [];

  wordIds.slice(0, 6).forEach((id, idx) => {
    const distractors = pool
      .filter((other) => other !== id)
      .sort((a, b) => ((a.charCodeAt(0) + idx * 7) % 13) - ((b.charCodeAt(0) + idx * 5) % 13))
      .slice(0, 3);
    const options = [id, ...distractors].sort(
      (a, b) => ((a.charCodeAt(0) * 3 + idx) % 11) - ((b.charCodeAt(0) * 3 + idx) % 11),
    );
    const type =
      idx % 3 === 0 ? 'new_word_picture' : idx % 3 === 1 ? 'listen_picture' : 'listen_hanzi';
    questions.push({
      id: `mini-${catId}-${idx}`,
      type,
      targetId: id,
      optionIds: options,
      correctOptionId: id,
    });
  });

  return {
    id: `mini-${catId}`,
    unitId: 'explore',
    index: 1,
    title: { pao: titlePao, my: titleMy },
    subtitle: { pao: 'စမ်ꩻအမေးအဖြေႏ', my: 'အမေးအဖြေ လေ့ကျင့်ခန်း' },
    icon: 'star',
    xpReward: 15,
    vocabIds: wordIds,
    questions,
  };
}

export function ExploreView({
  langMode,
  audioEngine,
  learnedVocabIds,
  customPhrases,
  navRequest,
  onDeleteCustomPhrase,
  onMarkWordsLearned,
  onStartQuickQuiz,
  onJumpToUnit,
  onNotify,
}: ExploreViewProps) {
  const [subTab, setSubTab] = useState<ExploreSubTab>('words');
  const [openCatId, setOpenCatId] = useState<string | null>(null);
  const [activePinyin, setActivePinyin] = useState<string | null>(null);
  const [bookSearch, setBookSearch] = useState('');
  const [bookTopic, setBookTopic] = useState<string>('all');
  const [schemaMode, setSchemaMode] = useState<'json' | 'sql'>('json');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!navRequest) return;
    setSubTab(navRequest.subTab);
    setBookTopic(navRequest.topic);
    setBookSearch('');
  }, [navRequest]);

  const openCat = WORD_CATEGORIES.find((c) => c.id === openCatId) ?? null;
  const totalWords = PHRASE_ENTRIES.length;
  const learnedCount = PHRASE_ENTRIES.filter((p) => learnedVocabIds.includes(p.id)).length;
  const overallPct = Math.round((learnedCount / Math.max(1, totalWords)) * 100);

  const allBookPhrases = [...customPhrases, ...DAILY_PHRASES];
  const filteredBook = allBookPhrases.filter((p) => {
    if (!matchesMenuTopic(p.category, bookTopic)) return false;
    const q = bookSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.chinese.simplified.includes(q) ||
      p.chinese.pinyin.toLowerCase().includes(q) ||
      p.pronunciation.pao.includes(q) ||
      p.pronunciation.burmese.includes(q) ||
      p.meaning.pao.includes(q) ||
      p.meaning.burmese.includes(q) ||
      p.meaning.english.toLowerCase().includes(q)
    );
  });

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission failures
    }
  };

  const handleDownloadJson = () => {
    const payload = {
      schemaVersion: '1.1.0',
      languages: {
        source: 'zh-Hans',
        pronunciations: ['blk-MM (Pa-O)', 'my-MM (Burmese)', 'pinyin'],
        translations: ['blk-MM (Pa-O)', 'my-MM (Burmese)', 'en'],
      },
      counts: {
        vocabulary: PHRASE_ENTRIES.length,
        sentences: DAILY_PHRASES.length,
        custom: customPhrases.length,
      },
      phrases: [...PHRASE_ENTRIES, ...DAILY_PHRASES, ...customPhrases],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'khai-pao-chinese-phrasebook.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = [
      ['Type', 'Category', 'HSK', 'Chinese', 'Pinyin', 'Pa-O Pronunciation', 'Burmese Pronunciation', 'Pa-O Meaning', 'Burmese Meaning', 'English'].join(','),
      ...PHRASE_ENTRIES.map((p) =>
        ['word', p.category, String(p.hskLevel), p.chinese.simplified, p.chinese.pinyin, p.pronunciation.pao, p.pronunciation.burmese, p.meaning.pao, p.meaning.burmese, p.meaning.english]
          .map(esc)
          .join(','),
      ),
      ...[...DAILY_PHRASES, ...customPhrases].map((p) =>
        ['sentence', p.category, String(p.hskLevel), p.chinese.simplified, p.chinese.pinyin, p.pronunciation.pao, p.pronunciation.burmese, p.meaning.pao, p.meaning.burmese, p.meaning.english]
          .map(esc)
          .join(','),
      ),
    ];
    // UTF-8 BOM so Excel / WPS / mobile viewers render Myanmar, Pa'O & Chinese properly
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'khai-pao-chinese-phrasebook.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 lg:px-8 pt-1 pb-24 lg:pb-12">
      {/* Sub-navigation bar matching Screenshot 4 */}
      <nav className="flex items-center justify-center lg:justify-start gap-6 sm:gap-8 border-b border-[#EFE7DB] mb-6 overflow-x-auto">
        {(
          [
            { id: 'words', label: UI.explore.words },
            { id: 'pinyin', label: UI.explore.pinyin },
            { id: 'book', label: UI.explore.book },
            { id: 'schema', label: UI.explore.schema },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`relative pb-3 pt-2 text-sm sm:text-base font-medium whitespace-nowrap shrink-0 transition-colors ${
                active ? 'text-[#2A211B] font-bold' : 'text-[#8C7E71] hover:text-[#2A211B]'
              }`}
            >
              <span className="font-myanmar">
                {langMode === 'burmese' ? tab.label.my : tab.label.pao}
              </span>
              {active && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-7 h-0.5 rounded-full bg-[#E85A5A]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* ========================
          SUB-TAB 1: WORDS (Screenshot 4)
         ======================== */}
      {subTab === 'words' && (
        <div className="space-y-6">
          {/* Warm Amber HSK 1 Progress Banner */}
          <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-[#F7AA42] to-[#EC8F1D] text-white shadow-sm">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4 flex-wrap">
                <h1 className="font-display italic font-bold text-3xl tracking-tight">HSK 1–3</h1>
                <div className="min-w-[140px]">
                  <div className="text-xs font-semibold tabular-nums mb-1 text-white/95">
                    {learnedCount}/{totalWords}
                  </div>
                  <div className="h-2 bg-white/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(4, overallPct)}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="px-3.5 py-2 rounded-xl bg-white/95 text-[#2A211B] text-xs font-semibold hover:bg-white flex items-center gap-1.5 min-h-[40px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="px-3.5 py-2 rounded-xl bg-[#231B16]/90 text-white text-xs font-semibold hover:bg-[#231B16] flex items-center gap-1.5 min-h-[40px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-white/95 mt-3 max-w-2xl">
              <Bilingual text={UI.explore.hskDesc} mode={langMode} />
            </p>
          </div>

          {/* Numbered Category Cards Grid (1 col mobile like Screenshot 4, 2 col desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {WORD_CATEGORIES.map((cat) => {
              const catLearned = cat.wordIds.filter((id) => learnedVocabIds.includes(id)).length;
              const catPct = Math.round((catLearned / Math.max(1, cat.wordIds.length)) * 100);
              const firstPhrase = PHRASE_MAP[cat.wordIds[0]];

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setOpenCatId(cat.id)}
                  className="group relative bg-white border border-[#E8DFD3] hover:border-[#F59E2D] rounded-2xl overflow-hidden flex items-stretch text-left transition-all active:scale-[0.99] min-h-[110px]"
                >
                  {/* Numbered Thumbnail Square */}
                  <div
                    className="thumb-accent-box w-26 sm:w-28 shrink-0 relative flex items-center justify-center p-2"
                    style={{ backgroundColor: cat.accentBg }}
                  >
                    <span className="absolute top-0 left-0 px-2.5 py-0.5 rounded-br-xl bg-[#A89E94] text-white text-xs font-display italic font-bold tabular-nums">
                      {cat.number}
                    </span>
                    {firstPhrase?.illustrationKey && (
                      <VocabIllustration
                        name={firstPhrase.illustrationKey}
                        className="w-18 h-14 transition-transform duration-150 group-hover:scale-105"
                      />
                    )}
                  </div>

                  {/* Title & Progress */}
                  <div className="flex-1 p-4 pr-10 flex flex-col justify-center min-w-0">
                    <h2 className="text-base font-bold text-[#2A211B] leading-snug">
                      <Bilingual text={cat.title} mode={langMode} />
                    </h2>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex-1 h-2 bg-[#ECE6DC] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#F59E2D] rounded-full transition-all duration-300"
                          style={{ width: `${catPct}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#786A5F] tabular-nums shrink-0">
                        {catLearned}/{cat.wordIds.length}
                      </span>
                    </div>
                  </div>

                  {/* Orange diagonal corner arrow (signature detail from Screenshot 4!) */}
                  <div
                    className="absolute bottom-0 right-0 w-10 h-10 flex items-end justify-end p-1.5 text-white transition-colors"
                    style={{
                      background: 'linear-gradient(135deg, transparent 50%, #F59E2D 50%)',
                    }}
                    aria-hidden="true"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================
          SUB-TAB 2: PINYIN WITH PA'O & BURMESE GUIDES
         ======================== */}
      {subTab === 'pinyin' && (
        <div className="space-y-8">
          {(
            [
              {
                key: 'tone',
                title: { pao: 'အငဝ်းအတက်အလင်ꩻ ၄ မျိုꩻ (Tones)', my: 'တရုတ်အသံ ၄ မျိုး (Tones)' },
              },
              {
                key: 'initial',
                title: { pao: 'ဗျည်းအစဖုံႏ (Initials)', my: 'ဗျည်းအစများ (Initials)' },
              },
              {
                key: 'final',
                title: { pao: 'သရအဆုဲင်ꩻဖုံႏ (Finals)', my: 'သရအဆုံးများ (Finals)' },
              },
            ] as const
          ).map((section) => {
            const list = PINYIN_SOUNDS.filter((s) => s.group === section.key);
            return (
              <section key={section.key}>
                <h2 className="text-base sm:text-lg font-bold text-[#2A211B] mb-3">
                  <Bilingual text={section.title} mode={langMode} inline />
                </h2>
                <div
                  className={`grid gap-3 ${
                    section.key === 'tone'
                      ? 'grid-cols-2 md:grid-cols-4'
                      : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6'
                  }`}
                >
                  {list.map((sound) => {
                    const isActive = activePinyin === `${sound.group}-${sound.symbol}`;
                    return (
                      <button
                        key={`${sound.group}-${sound.symbol}`}
                        type="button"
                        onClick={async () => {
                          setActivePinyin(`${sound.group}-${sound.symbol}`);
                          await playChineseAudio(sound.exampleHanzi, {
                            speed: 'slow',
                            engine: audioEngine,
                          });
                          setActivePinyin(null);
                        }}
                        className={`rounded-2xl p-3.5 text-left transition-all ${
                          isActive ? 'tactile-card-selected' : 'tactile-card'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display font-bold text-xl text-[#2A211B]">
                            {sound.symbol}
                          </span>
                          <span className="font-zh text-sm text-[#8C7E71]">
                            {sound.exampleHanzi}
                          </span>
                        </div>
                        <div className="mt-1.5">
                          <PronunciationLines
                            paoPron={sound.paoPron}
                            burmesePron={sound.burmesePron}
                            mode={langMode}
                            compact
                          />
                        </div>
                        <p className="text-[11px] text-[#786A5F] mt-1.5 leading-snug font-myanmar">
                          {langMode === 'burmese' ? sound.note.my : sound.note.pao}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ========================
          SUB-TAB 3: PHRASE BOOK
         ======================== */}
      {subTab === 'book' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#8C7E71] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder={
                  langMode === 'pao'
                    ? 'ထိုမ်ႏခယ်ႏ၊ ပအိုဝ်ႏ မွေးတဝ်း မြန်မာ...'
                    : 'တရုတ်၊ ပအိုဝ်း သို့မဟုတ် မြန်မာဖြင့် ရှာဖွေပါ...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E5DBD0] text-sm font-myanmar text-[#2A211B] placeholder:text-[#A39689] focus:outline-none focus:border-[#F59E2D]"
              />
            </div>
            <div className="flex items-center gap-2.5 justify-between sm:justify-end">
              <span className="text-xs text-[#786A5F] tabular-nums font-myanmar">
                {filteredBook.length} / {allBookPhrases.length}
              </span>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E5DBD0] hover:border-[#F59E2D] text-xs font-semibold text-[#2A211B] flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#C9760E]" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E5DBD0] hover:border-[#F59E2D] text-xs font-semibold text-[#2A211B] flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#C9760E]" />
                <span>JSON</span>
              </button>
            </div>
          </div>

          {/* Primary 5 Menu Category Buttons (အလုပ် · စားသောက် · ရောင်းဝယ် · ဆေးရုံဆေးခန်း · အရာအားလုံး) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {MENU_CATEGORY_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = bookTopic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBookTopic(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-myanmar whitespace-nowrap shrink-0 transition-colors border min-h-[38px] ${
                    active
                      ? 'bg-[#231B16] text-white border-[#231B16] font-bold'
                      : 'bg-white text-[#3C322B] border-[#E8DFD3] hover:border-[#F59E2D] font-medium'
                  }`}
                >
                  <Icon
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: active ? '#F7C948' : item.accent }}
                  />
                  <span>{langMode === 'pao' ? item.labelPao : item.labelMy}</span>
                </button>
              );
            })}
          </div>

          {/* Fine-grained Sub-topic Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {BOOK_TOPICS.filter((t) => t.id !== 'all' && t.id !== 'health_emergency').map((topic) => {
              const active = bookTopic === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setBookTopic(topic.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-myanmar whitespace-nowrap shrink-0 transition-colors border ${
                    active
                      ? 'bg-[#F59E2D] text-[#231B16] border-[#F59E2D] font-bold'
                      : 'bg-[#FAF6F0] text-[#6E6055] border-[#EAE1D5] hover:border-[#F59E2D]'
                  }`}
                >
                  {langMode === 'burmese' ? topic.label.my : topic.label.pao}
                </button>
              );
            })}
          </div>

          {/* Optional 1-tap Jump to Related Quiz Unit */}
          {onJumpToUnit &&
            MENU_CATEGORY_ITEMS.find((m) => m.id === bookTopic && m.unitId) && (() => {
              const activeMenu = MENU_CATEGORY_ITEMS.find((m) => m.id === bookTopic)!;
              return (
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#FFF6E8] border border-[#F2D5A5] text-xs font-myanmar">
                  <span className="text-[#4A3B2F] font-medium">
                    {langMode === 'pao'
                      ? `${activeMenu.labelPao} အမေးအဖြေႏသင်ခန်းစာ လွေꩻလေ့ကျင့်နွောင်ꩻဒျာႏ`
                      : `${activeMenu.labelMy} ဆိုင်ရာ အမေးအဖြေသင်ခန်းစာ လေ့ကျင့်လိုပါသလား?`}
                  </span>
                  <button
                    type="button"
                    onClick={() => activeMenu.unitId && onJumpToUnit(activeMenu.unitId)}
                    className="px-3 py-1.5 rounded-lg bg-[#F59E2D] text-[#231B16] font-bold whitespace-nowrap shrink-0 flex items-center gap-1"
                  >
                    <span>လေ့ကျင့်မည်</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })()}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBook.map((phrase) => (
              <div
                key={phrase.id}
                className="bg-white border border-[#E8DFD3] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {phrase.isCustom && (
                      <div className="text-[11px] font-semibold text-[#0F766E] mb-0.5 font-myanmar">
                        သိမ်ꩻခါꩻဒျာႏ · သိမ်းထားသောစကားစု
                      </div>
                    )}
                    <div className="font-zh text-2xl font-bold text-[#2A211B]">
                      {phrase.chinese.simplified}
                    </div>
                    <div className="text-xs text-[#8C7E71] font-medium">
                      {phrase.chinese.pinyin}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        playChineseAudio(phrase.chinese.simplified, {
                          speed: 'normal',
                          engine: audioEngine,
                        })
                      }
                      aria-label="Play audio"
                      className="w-9 h-9 rounded-xl bg-[#FFF7E8] text-[#C9760E] flex items-center justify-center"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playChineseAudio(phrase.chinese.simplified, {
                          speed: 'slow',
                          engine: audioEngine,
                        })
                      }
                      aria-label="Play slowly"
                      className="w-9 h-9 rounded-xl bg-[#FAF6F0] text-[#5C5047] flex items-center justify-center"
                    >
                      <Turtle className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await shareContent({
                          title: phrase.chinese.simplified,
                          text: formatPhraseShareText(phrase),
                        });
                        if (res === 'copied') {
                          onNotify?.(`"${phrase.chinese.simplified}" စကားစု ကူးယူပြီးပါပြီ!`);
                        }
                      }}
                      aria-label="Share phrase"
                      title="မျှဝေရန် (Share)"
                      className="w-9 h-9 rounded-xl bg-[#EAF8F0] text-[#217845] flex items-center justify-center"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    {phrase.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomPhrase(phrase.id)}
                        aria-label="Delete saved phrase"
                        className="w-9 h-9 rounded-xl bg-[#FDEEEE] text-[#C43D3D] flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <PronunciationLines
                  paoPron={phrase.pronunciation.pao}
                  burmesePron={phrase.pronunciation.burmese}
                  mode={langMode}
                />

                <div className="text-sm font-semibold text-[#3C322B] pt-2 border-t border-[#F2ECE3]">
                  <Bilingual
                    text={{ pao: phrase.meaning.pao, my: phrase.meaning.burmese }}
                    mode={langMode}
                  />
                </div>

                {phrase.syllables.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {phrase.syllables.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          playChineseAudio(s.hanzi, { speed: 'normal', engine: audioEngine })
                        }
                        className="px-2 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#FFF4E0] text-left transition-colors"
                      >
                        <span className="font-zh text-xs font-bold text-[#2A211B] mr-1">
                          {s.hanzi}
                        </span>
                        <span className="text-[10px] font-myanmar text-[#0F766E]">
                          {langMode === 'burmese' ? s.burmesePron : s.paoPron}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================
          SUB-TAB 4: JSON & SQL SCHEMA INSPECTOR
         ======================== */}
      {subTab === 'schema' && (
        <div className="space-y-5 max-w-4xl">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-lg font-bold text-[#2A211B]">
                Chinese · Pa&apos;O · Burmese Data Structure
              </h2>
              <p className="text-xs text-[#786A5F] font-myanmar mt-0.5">
                ခယ်ႏစာ၊ ပအိုဝ်ႏအငဝ်းထန်ႏ၊ မြန်မာအသံထွက်၊ ပအိုဝ်ႏစာ တွမ်ႏ မြန်မာစာ သိမ်ꩻပုံႏ (ဥပမာႏ - 你好)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#F2ECE3] rounded-xl">
                <button
                  type="button"
                  onClick={() => setSchemaMode('json')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    schemaMode === 'json' ? 'bg-white text-[#2A211B] shadow-xs' : 'text-[#6E6055]'
                  }`}
                >
                  JSON Example
                </button>
                <button
                  type="button"
                  onClick={() => setSchemaMode('sql')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    schemaMode === 'sql' ? 'bg-white text-[#2A211B] shadow-xs' : 'text-[#6E6055]'
                  }`}
                >
                  SQL Schema
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="px-3.5 py-2 rounded-xl tactile-btn-amber text-xs font-semibold flex items-center gap-1.5 min-h-[38px]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3.5 py-2 rounded-xl bg-[#231B16] text-white hover:bg-[#3A2D25] text-xs font-semibold flex items-center gap-1.5 min-h-[38px]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="bg-[#231B16] text-[#F7F1E8] rounded-2xl overflow-hidden border border-[#3B2F28]">
            <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-[#CFC3B5]">
              <span>
                {schemaMode === 'json' ? 'greeting-example.json (你好)' : 'schema.sql (PostgreSQL / SQLite)'}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    schemaMode,
                    schemaMode === 'json'
                      ? JSON.stringify(GREETING_JSON_EXAMPLE, null, 2)
                      : SQL_SCHEMA_EXAMPLE,
                  )
                }
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                {copiedKey === schemaMode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#5CE092]" />
                    <Bilingual text={UI.explore.copied} mode={langMode} inline />
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <Bilingual text={UI.explore.copyJson} mode={langMode} inline />
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 text-xs leading-relaxed overflow-x-auto font-mono">
              {schemaMode === 'json'
                ? JSON.stringify(GREETING_JSON_EXAMPLE, null, 2)
                : SQL_SCHEMA_EXAMPLE}
            </pre>
          </div>
        </div>
      )}

      {/* Category Flashcard Deck Modal */}
      {openCat && (
        <PrimerModal
          title={openCat.title}
          subtitle={{
            pao: `ငဝ်းရာႏ ${openCat.wordIds.length} ငွါ`,
            my: `စကားလုံး ${openCat.wordIds.length} လုံး`,
          }}
          phrases={openCat.wordIds
            .map((id) => PHRASE_MAP[id])
            .filter((p): p is PhraseEntry => Boolean(p))}
          langMode={langMode}
          audioEngine={audioEngine}
          onClose={() => setOpenCatId(null)}
          onMarkStudied={() => onMarkWordsLearned(openCat.wordIds)}
          onStartQuiz={() => {
            const lesson = buildCategoryMiniQuiz(
              openCat.id,
              openCat.title.pao,
              openCat.title.my,
              openCat.wordIds,
            );
            setOpenCatId(null);
            onStartQuickQuiz(lesson);
          }}
        />
      )}
    </div>
  );
}
