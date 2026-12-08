import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  Turtle,
  Send,
  X,
  BookmarkPlus,
  Check,
  Loader2,
  MessageSquareText,
  BookOpenCheck,
  Languages,
} from 'lucide-react';
import type {
  AudioEngine,
  ChatTurn,
  LangDisplayMode,
  PhraseEntry,
  SyllableBreakdown,
  TalkScenario,
} from '../types';
import { TALK_SCENARIOS, TUTORS } from '../data/curriculum';
import { UI } from '../data/uiStrings';
import { Bilingual, PronunciationLines } from '../components/BilingualLabel';
import { PandaMascot } from '../components/PandaMascot';
import { VocabIllustration } from '../components/VocabIllustration';
import { isAndroidApkRuntime, playChineseAudio } from '../utils/audio';

interface TalkViewProps {
  langMode: LangDisplayMode;
  audioEngine: AudioEngine;
  onSaveCustomPhrase: (phrase: PhraseEntry) => void;
  onEarnXp: (xp: number) => void;
}

interface TranslateResult {
  chinese: string;
  pinyin: string;
  paoPronunciation: string;
  burmesePronunciation: string;
  paoText: string;
  burmeseText: string;
  englishText: string;
  notePao: string;
  noteBurmese: string;
  syllables: SyllableBreakdown[];
}

export function TalkView({ langMode, audioEngine, onSaveCustomPhrase, onEarnXp }: TalkViewProps) {
  const [tutorIdx, setTutorIdx] = useState(0);
  const [levelFilter, setLevelFilter] = useState<'all' | 'beginner' | 'intermediate'>('all');

  // Active AI Chat session
  const [activeChat, setActiveChat] = useState<{
    titlePao: string;
    titleMy: string;
    scenarioContext: string;
  } | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Instant Pronunciation Converter (Chinese <-> Pa'O & Burmese)
  const [convInput, setConvInput] = useState('');
  const [convLoading, setConvLoading] = useState(false);
  const [convError, setConvError] = useState<string | null>(null);
  const [convResult, setConvResult] = useState<TranslateResult | null>(null);
  const [convSaved, setConvSaved] = useState(false);

  const tutor = TUTORS[tutorIdx];

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, chatLoading]);

  const startFreeTalk = () => {
    setActiveChat({
      titlePao: `${tutor.name} · ဒေါ့ꩻလွစ်လပ်`,
      titleMy: `${tutor.name} · လွတ်လပ်စွာစကားပြော`,
      scenarioContext: 'Friendly free beginner Chinese conversation about daily life and greetings',
    });
    setChatError(null);
    setTurns([
      {
        id: 'init-1',
        role: 'tutor',
        chinese: tutor.greetingChinese,
        pinyin: tutor.greetingPinyin,
        paoPronunciation: tutor.greetingPaoPron,
        burmesePronunciation: tutor.greetingMyPron,
        paoText: tutor.greetingPao,
        burmeseText: tutor.greetingMy,
        suggestedReplies: [
          {
            chinese: '你好！我很好。',
            pinyin: 'Nǐ hǎo! Wǒ hěn hǎo.',
            paoPronunciation: 'နီႏ ဟဝ်ႏ! ဝေါႏ ဟဲန်ႏ ဟဝ်ႏ။',
            burmesePronunciation: 'နီ ဟောင်! ဝေါ် ဟန် ဟောင်။',
            paoText: 'မင်္ဂလာႏ! ခွေအုံဟဝ်ဒျာႏ။',
            burmeseText: 'မင်္ဂလာပါ! နေကောင်းပါတယ်။',
          },
          {
            chinese: '我想学吃的东西。',
            pinyin: 'Wǒ xiǎng xué chī de dōngxi.',
            paoPronunciation: 'ဝေါႏ ဆျင်ႏ ဆွဲႏ ချို တ တုံ ဆီ။',
            burmesePronunciation: 'ဝေါ် ရှောင် ရွှယ် ချစ် တ တုံး ရှီ။',
            paoText: 'ခွေမဲဉ်သွဉ် အံႏအွꩻခရာႏ။',
            burmeseText: 'အစားအသောက်အကြောင်း သင်ချင်ပါတယ်။',
          },
        ],
      },
    ]);
    playChineseAudio(tutor.greetingChinese, { speed: 'normal', engine: audioEngine, voice: tutor.voice });
  };

  const startScenario = (sc: TalkScenario) => {
    setActiveChat({
      titlePao: sc.title.pao,
      titleMy: sc.title.my,
      scenarioContext: sc.openingPrompt,
    });
    setChatError(null);
    setTurns([
      {
        id: `sc-${sc.id}-init`,
        role: 'tutor',
        chinese: sc.starterChinese,
        pinyin: sc.starterPinyin,
        paoPronunciation: sc.starterPaoPron,
        burmesePronunciation: sc.starterMyPron,
        paoText: sc.starterPao,
        burmeseText: sc.starterMy,
        suggestedReplies: sc.suggestedReplies,
      },
    ]);
    playChineseAudio(sc.starterChinese, { speed: 'normal', engine: audioEngine, voice: tutor.voice });
  };

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || chatLoading || !activeChat) return;
    setChatError(null);
    setChatInput('');

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      rawText: clean,
    };
    const nextHistory = [...turns, userTurn];
    setTurns(nextHistory);
    setChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorName: tutor.name,
          scenario: activeChat.scenarioContext,
          level: levelFilter === 'intermediate' ? 'Intermediate (HSK 2)' : 'Beginner (HSK 1)',
          history: nextHistory.slice(-8).map((t) => ({
            role: t.role,
            text: t.role === 'user' ? t.rawText : t.chinese,
          })),
          message: clean,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach AI tutor');
      }

      const tutorTurn: ChatTurn = {
        id: `t-${Date.now()}`,
        role: 'tutor',
        chinese: data.chinese,
        pinyin: data.pinyin,
        paoPronunciation: data.paoPronunciation,
        burmesePronunciation: data.burmesePronunciation,
        paoText: data.paoText,
        burmeseText: data.burmeseText,
        tipPao: data.tipPao,
        tipBurmese: data.tipBurmese,
        suggestedReplies: Array.isArray(data.suggestedReplies) ? data.suggestedReplies : [],
      };
      setTurns((prev) => [...prev, tutorTurn]);
      onEarnXp(3);
      if (data.chinese) {
        playChineseAudio(data.chinese, { speed: 'normal', engine: audioEngine, voice: tutor.voice });
      }
    } catch (err) {
      setChatError(
        isAndroidApkRuntime()
          ? 'အော့ဖ်လိုင်း APK တွင် AI တိုက်ရိုက်စာပြန်စနစ် မရရှိသေးပါ။ အထက်ပါ စကားပြောဥပမာများနှင့် Learn / Explore စကားစုများကို အော့ဖ်လိုင်း အပြည့်အစုံ လေ့ကျင့်နိုင်ပါသည်။'
          : err instanceof Error
            ? err.message
            : 'Failed to reply.',
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleConvert = async (sample?: string) => {
    const query = (sample ?? convInput).trim();
    if (!query || convLoading) return;
    if (sample) setConvInput(sample);
    setConvLoading(true);
    setConvError(null);
    setConvSaved(false);

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Translation request failed.');
      setConvResult(data as TranslateResult);
      if (data.chinese) {
        playChineseAudio(data.chinese, { speed: 'normal', engine: audioEngine });
      }
    } catch (err) {
      setConvError(
        isAndroidApkRuntime()
          ? 'အော့ဖ်လိုင်း APK တွင် AI ဘာသာပြန်စနစ် မရရှိသေးပါ။ Explore စကားစုစာအုပ်တွင် စကားလုံး ၉၅ လုံးနှင့် ဝါကျ ၁၂၂ ကြောင်းကို အော့ဖ်လိုင်း ရှာဖွေနားထောင်နိုင်ပါသည်။'
          : err instanceof Error
            ? err.message
            : 'Could not generate pronunciation.',
      );
    } finally {
      setConvLoading(false);
    }
  };

  const handleSaveConverted = () => {
    if (!convResult) return;
    const entry: PhraseEntry = {
      id: `custom-${Date.now()}`,
      category: 'custom',
      hskLevel: 1,
      chinese: {
        simplified: convResult.chinese,
        pinyin: convResult.pinyin,
      },
      pronunciation: {
        pao: convResult.paoPronunciation,
        burmese: convResult.burmesePronunciation,
      },
      meaning: {
        pao: convResult.paoText,
        burmese: convResult.burmeseText,
        english: convResult.englishText,
      },
      syllables: convResult.syllables,
      usageNote: {
        pao: convResult.notePao,
        my: convResult.noteBurmese,
      },
      isCustom: true,
    };
    onSaveCustomPhrase(entry);
    setConvSaved(true);
  };

  const filteredScenarios = TALK_SCENARIOS.filter((s) =>
    levelFilter === 'all' ? true : s.level === levelFilter,
  );
  const topicGroups = Array.from(new Set(filteredScenarios.map((s) => s.topicNumber)));

  return (
    <div className="w-full max-w-6xl mx-auto px-4 lg:px-8 pt-2 pb-24 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Peach AI Tutor Hero Card + Instant Pronunciation Converter */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Tutor Hero Card (matching Screenshot 1) */}
          <div
            className="rounded-3xl p-5 sm:p-6 border border-[#F3DDD1] relative overflow-hidden"
            style={{ backgroundColor: tutor.accentColor }}
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#8C5B4A] mb-2">
              <span className="flex items-center gap-1.5">
                <MessageSquareText className="w-4 h-4" />
                <Bilingual text={UI.talk.aiTutor} mode={langMode} inline />
              </span>
              <span className="text-[#5E443A] font-medium">{tutor.name}</span>
            </div>

            {/* Mascot Carousel */}
            <div className="flex items-center justify-between my-2">
              <button
                type="button"
                aria-label="Previous tutor"
                onClick={() => setTutorIdx((i) => (i - 1 + TUTORS.length) % TUTORS.length)}
                className="w-10 h-10 rounded-full bg-white/75 hover:bg-white text-[#5C4A40] flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex flex-col items-center">
                <PandaMascot
                  pose="portrait"
                  variant={tutor.mascotVariant}
                  className="w-36 h-36 sm:w-40 sm:h-40"
                />
                <div className="text-xs font-medium text-[#6E5448] -mt-2">
                  <Bilingual text={tutor.role} mode={langMode} inline />
                </div>
              </div>
              <button
                type="button"
                aria-label="Next tutor"
                onClick={() => setTutorIdx((i) => (i + 1) % TUTORS.length)}
                className="w-10 h-10 rounded-full bg-white/75 hover:bg-white text-[#5C4A40] flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <p className="text-center text-xs sm:text-sm text-[#3A2B24] leading-relaxed mt-3 mb-5 max-w-sm mx-auto">
              <Bilingual
                text={UI.talk.heroPrompt}
                mode={langMode}
                myClassName="text-[#6E564B] mt-1 text-xs"
              />
            </p>

            {/* Primary Dual Buttons (exact dark espresso + crisp white pairing from Screenshot 1) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={startFreeTalk}
                className="py-3 px-4 rounded-full bg-[#231B16] text-white text-xs sm:text-sm font-semibold hover:bg-[#3A2D25] active:scale-[0.98] transition-all min-h-[46px]"
              >
                <Bilingual text={UI.talk.freeTalk} mode={langMode} />
              </button>
              <button
                type="button"
                onClick={() => startScenario(TALK_SCENARIOS[0])}
                className="py-3 px-4 rounded-full bg-white text-[#231B16] text-xs sm:text-sm font-semibold border border-[#E8D7CD] hover:bg-[#FFFBF8] active:scale-[0.98] transition-all min-h-[46px]"
              >
                <Bilingual text={UI.talk.scenarioTalk} mode={langMode} />
              </button>
            </div>
          </div>

          {/* Instant Pa'O & Burmese Chinese Pronunciation Generator */}
          <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5">
            <div className="flex items-center gap-2 text-[#2A211B] font-bold text-base mb-1">
              <Languages className="w-5 h-5 text-[#F59E2D] shrink-0" />
              <Bilingual text={UI.talk.converterTitle} mode={langMode} inline />
            </div>
            <p className="text-xs text-[#786A5F] mb-3">
              <Bilingual text={UI.talk.converterHint} mode={langMode} />
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConvert();
              }}
              className="flex flex-col gap-2.5"
            >
              <input
                type="text"
                value={convInput}
                onChange={(e) => setConvInput(e.target.value)}
                placeholder={
                  langMode === 'pao'
                    ? 'ဥပမာ - ထမင်းစားပြီးပြီလား / 你吃了吗 / မင်္ဂလာႏ...'
                    : 'ဥပမာ - ထမင်းစားပြီးပြီလား / 你吃了吗 / ဈေးဘယ်လောက်လဲ'
                }
                className="w-full px-4 py-3 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0] text-sm font-myanmar text-[#2A211B] placeholder:text-[#A39689] focus:outline-none focus:border-[#F59E2D]"
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs text-[#786A5F] flex-wrap">
                  {[
                    'ခွင့်တစ်ရက်တောင်းချင်တယ်',
                    'တစ်လလစာဘယ်လောက်လဲ',
                    'သန့်စင်ခန်းဘယ်မှာလဲ',
                    'ဖျားနေလို့ ဆေးဝယ်ချင်တယ်',
                    'အစပ်မထည့်ပါနဲ့',
                  ].map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => handleConvert(ex)}
                      className="underline decoration-[#D8CCBC] hover:text-[#2A211B] font-myanmar"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={convLoading || !convInput.trim()}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold min-h-[40px] flex items-center gap-1.5 shrink-0 ${
                    convLoading || !convInput.trim()
                      ? 'tactile-btn-disabled'
                      : 'tactile-btn-amber'
                  }`}
                >
                  {convLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <Bilingual text={UI.talk.generateBtn} mode={langMode} inline />
                </button>
              </div>
            </form>

            {convError && (
              <p className="mt-3 text-xs text-[#C43D3D] bg-[#FDEEEE] rounded-xl px-3 py-2">
                {convError}
              </p>
            )}

            {convResult && (
              <div className="mt-4 pt-4 border-t border-[#F0E8DC] space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-zh text-2xl font-bold text-[#2A211B]">
                      {convResult.chinese}
                    </div>
                    <div className="text-xs text-[#8C7E71] font-medium mt-0.5">
                      {convResult.pinyin}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        playChineseAudio(convResult.chinese, { speed: 'normal', engine: audioEngine })
                      }
                      aria-label="Play audio"
                      className="w-10 h-10 rounded-xl bg-[#FFF7E8] border border-[#F2CF9B] text-[#C9760E] flex items-center justify-center"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playChineseAudio(convResult.chinese, { speed: 'slow', engine: audioEngine })
                      }
                      aria-label="Play slowly"
                      className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0] text-[#5C5047] flex items-center justify-center"
                    >
                      <Turtle className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <PronunciationLines
                  paoPron={convResult.paoPronunciation}
                  burmesePron={convResult.burmesePronunciation}
                  mode={langMode}
                />

                <div className="text-sm font-medium text-[#3A2F27]">
                  <Bilingual
                    text={{ pao: convResult.paoText, my: convResult.burmeseText }}
                    mode={langMode}
                  />
                </div>

                {convResult.syllables?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {convResult.syllables.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => playChineseAudio(s.hanzi, { speed: 'normal', engine: audioEngine })}
                        className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#FFF4E0] text-left"
                      >
                        <div className="flex items-baseline gap-1">
                          <span className="font-zh text-sm font-bold text-[#2A211B]">{s.hanzi}</span>
                          <span className="text-[10px] text-[#8C7E71]">{s.pinyin}</span>
                        </div>
                        <div className="text-[10px] font-myanmar text-[#0F766E]">{s.paoPron}</div>
                        <div className="text-[10px] font-myanmar text-[#B45309]">{s.burmesePron}</div>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled={convSaved}
                  onClick={handleSaveConverted}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[40px] ${
                    convSaved
                      ? 'bg-[#EAF8F0] text-[#217845]'
                      : 'bg-[#F4EEE4] text-[#2A211B] hover:bg-[#EAE0D1]'
                  }`}
                >
                  {convSaved ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
                  <Bilingual text={convSaved ? UI.talk.saved : UI.talk.saveToBook} mode={langMode} inline />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Teaching Topics List (matching Screenshot 1) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-xl font-bold text-[#2A211B] flex items-center gap-2">
              <BookOpenCheck className="w-5 h-5 text-[#2A211B]" />
              <Bilingual text={UI.talk.teaching} mode={langMode} inline />
            </h2>

            {/* Interactive Level Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-[#F2ECE3] rounded-xl">
              {(
                [
                  { id: 'all', label: UI.talk.all },
                  { id: 'beginner', label: UI.talk.beginner },
                  { id: 'intermediate', label: UI.talk.intermediate },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLevelFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    levelFilter === tab.id
                      ? 'bg-white text-[#2A211B] shadow-xs'
                      : 'text-[#6E6055] hover:text-[#2A211B]'
                  }`}
                >
                  <span className="font-myanmar">
                    {langMode === 'burmese' ? tab.label.my : tab.label.pao}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {topicGroups.map((topicNum) => {
            const items = filteredScenarios.filter((s) => s.topicNumber === topicNum);
            const first = items[0];
            if (!first) return null;

            return (
              <section key={topicNum} className="space-y-3">
                <div className="border-b border-[#EFE7DB] pb-2">
                  <div className="text-xs text-[#8C7E71] flex items-center gap-2">
                    <span>
                      <Bilingual text={UI.talk.topic} mode={langMode} inline /> {topicNum}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#B45309] font-medium">
                      <Bilingual text={UI.talk.free} mode={langMode} inline />
                    </span>
                  </div>
                  <h3 className="text-lg font-display font-bold text-[#2A211B] mt-0.5">
                    <Bilingual text={first.topicTitle} mode={langMode} inline />
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {items.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => startScenario(sc)}
                      style={{ backgroundColor: sc.bgTint }}
                      className="scenario-card-surface rounded-2xl p-5 text-left border border-black/5 hover:border-[#F59E2D] transition-all active:scale-[0.99] flex flex-col justify-between min-h-[176px]"
                    >
                      <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-xs mb-4">
                        <VocabIllustration name={sc.avatarKey} className="w-12 h-10" />
                      </div>
                      <div>
                        <div className="text-base font-bold text-[#2A211B]">
                          <Bilingual text={sc.title} mode={langMode} />
                        </div>
                        <div className="text-xs text-[#6E6055] mt-1">
                          <Bilingual text={sc.description} mode={langMode} inline />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* Fullscreen / Modal Live AI Tutor Chat */}
      <AnimatePresence>
        {activeChat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full sm:max-w-2xl h-[92vh] sm:h-[84vh] bg-[#FDFBF7] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden border border-[#E8DFD3] shadow-2xl"
            >
              {/* Chat Header */}
              <div className="px-4 py-3 bg-white border-b border-[#EFE7DB] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PandaMascot
                    pose="portrait"
                    variant={tutor.mascotVariant}
                    className="w-10 h-10 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#2A211B] truncate">
                      <Bilingual
                        text={{ pao: activeChat.titlePao, my: activeChat.titleMy }}
                        mode={langMode}
                        inline
                      />
                    </div>
                    <div className="text-[11px] text-[#786A5F]">
                      Chinese · Pinyin · ပအိုဝ်ႏ · မြန်မာ
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveChat(null)}
                  aria-label="Close chat"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C5047] hover:bg-[#F4EEE4]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {turns.map((turn) =>
                  turn.role === 'user' ? (
                    <div key={turn.id} className="flex justify-end">
                      <div className="max-w-[82%] bg-[#231B16] text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm font-zh font-myanmar">
                        {turn.rawText}
                      </div>
                    </div>
                  ) : (
                    <div key={turn.id} className="space-y-2.5">
                      <div className="bg-white border border-[#E8DFD3] rounded-2xl rounded-tl-sm p-4 max-w-[92%] space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-zh text-xl font-bold text-[#2A211B]">
                              {turn.chinese}
                            </div>
                            <div className="text-xs text-[#8C7E71] font-medium">{turn.pinyin}</div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                turn.chinese &&
                                playChineseAudio(turn.chinese, {
                                  speed: 'normal',
                                  engine: audioEngine,
                                  voice: tutor.voice,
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
                                turn.chinese &&
                                playChineseAudio(turn.chinese, {
                                  speed: 'slow',
                                  engine: audioEngine,
                                  voice: tutor.voice,
                                })
                              }
                              aria-label="Play slow"
                              className="w-9 h-9 rounded-xl bg-[#FAF6F0] text-[#5C5047] flex items-center justify-center"
                            >
                              <Turtle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {turn.paoPronunciation && turn.burmesePronunciation && (
                          <div className="pt-1.5 border-t border-[#F3ECE2]">
                            <PronunciationLines
                              paoPron={turn.paoPronunciation}
                              burmesePron={turn.burmesePronunciation}
                              mode={langMode}
                            />
                          </div>
                        )}

                        {turn.paoText && turn.burmeseText && (
                          <div className="text-xs sm:text-sm text-[#3E332B] pt-1">
                            <Bilingual
                              text={{ pao: turn.paoText, my: turn.burmeseText }}
                              mode={langMode}
                            />
                          </div>
                        )}

                        {(turn.tipPao || turn.tipBurmese) && (
                          <div className="text-[11px] text-[#6E6055] bg-[#FAF6F0] rounded-xl px-3 py-2">
                            <Bilingual
                              text={{
                                pao: turn.tipPao || turn.tipBurmese || '',
                                my: turn.tipBurmese || turn.tipPao || '',
                              }}
                              mode={langMode}
                            />
                          </div>
                        )}
                      </div>

                      {/* Tappable Suggested Replies */}
                      {turn.id === turns[turns.length - 1]?.id &&
                        turn.suggestedReplies &&
                        turn.suggestedReplies.length > 0 &&
                        !chatLoading && (
                          <div className="flex flex-col gap-2 pl-1">
                            {turn.suggestedReplies.map((sr, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => sendMessage(sr.chinese)}
                                className="text-left bg-[#FFF8EC] hover:bg-[#FDEBD0] border border-[#F2D2A2] rounded-2xl px-3.5 py-2.5 transition-colors max-w-[92%]"
                              >
                                <div className="flex items-baseline gap-2 flex-wrap">
                                  <span className="font-zh text-sm font-bold text-[#2A211B]">
                                    {sr.chinese}
                                  </span>
                                  <span className="text-[11px] text-[#8C7E71]">{sr.pinyin}</span>
                                </div>
                                <PronunciationLines
                                  paoPron={sr.paoPronunciation}
                                  burmesePron={sr.burmesePronunciation}
                                  mode={langMode}
                                  compact
                                />
                                <div className="text-[11px] text-[#5C5047] mt-0.5">
                                  <Bilingual
                                    text={{ pao: sr.paoText, my: sr.burmeseText }}
                                    mode={langMode}
                                    inline
                                  />
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  ),
                )}

                {chatLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#786A5F] px-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#F59E2D]" />
                    <span className="font-myanmar">
                      {tutor.name} အဝ်ႏတဲမ်းပြန်ႏ... / စာပြန်နေပါသည်...
                    </span>
                  </div>
                )}

                {chatError && (
                  <div className="text-xs text-[#C43D3D] bg-[#FDEEEE] rounded-xl px-3 py-2">
                    {chatError}
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Input bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(chatInput);
                }}
                className="p-3 bg-white border-t border-[#EFE7DB] pb-safe flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    langMode === 'pao'
                      ? UI.talk.sendPlaceholder.pao
                      : UI.talk.sendPlaceholder.my
                  }
                  className="flex-1 px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#E5DBD0] text-sm font-myanmar text-[#2A211B] placeholder:text-[#A39689] focus:outline-none focus:border-[#F59E2D]"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || chatLoading}
                  aria-label="Send message"
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    !chatInput.trim() || chatLoading ? 'tactile-btn-disabled' : 'tactile-btn-amber'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
