/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  Layers,
  MessageSquareMore,
  BookOpen,
  UserRound,
  Trophy,
  Flame,
  Menu,
  Mail,
  Info,
  Share2,
  Download,
  Sun,
  Moon,
} from 'lucide-react';
import type {
  AudioEngine,
  LangDisplayMode,
  LessonNode,
  NavTab,
  PhraseEntry,
  ThemeMode,
  UnitData,
  UserProgress,
} from './types';
import { PHRASE_MAP, UNITS } from './data/curriculum';
import { UI } from './data/uiStrings';
import { LearnView } from './views/LearnView';
import { TalkView } from './views/TalkView';
import { ExploreView } from './views/ExploreView';
import { ProfileView } from './views/ProfileView';
import { QuizSession } from './components/QuizSession';
import { PrimerModal } from './components/PrimerModal';
import { PandaMascot } from './components/PandaMascot';
import {
  AppMenuDrawer,
  InfoModal,
  MENU_CATEGORY_ITEMS,
  countForMenuTopic,
  type MenuTopicKey,
} from './components/AppMenuDrawer';
import { ShareModal, DownloadModal } from './components/ShareDownloadModals';
import {
  createDefaultProgress,
  loadProgress,
  loadTheme,
  saveProgress,
  saveTheme,
  todayKey,
} from './utils/storage';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: { pao: string; my: string };
  activeColor: string;
}> = [
  { id: 'learn', label: UI.tabs.learn, activeColor: '#F7C948' },
  { id: 'talk', label: UI.tabs.talk, activeColor: '#4CC37A' },
  { id: 'explore', label: UI.tabs.explore, activeColor: '#4BA6E8' },
  { id: 'profile', label: UI.tabs.profile, activeColor: '#F07178' },
];

function NavIcon({ id, active, color }: { id: NavTab; active: boolean; color: string }) {
  const props = {
    className: 'w-[22px] h-[22px]',
    style: { color: active ? color : '#9B8F85' },
    strokeWidth: active ? 2.4 : 1.8,
  };
  if (id === 'learn') return <Layers {...props} />;
  if (id === 'talk') return <MessageSquareMore {...props} />;
  if (id === 'explore') return <BookOpen {...props} />;
  return <UserRound {...props} />;
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<NavTab>('learn');
  const [activeUnitId, setActiveUnitId] = useState<string>(UNITS[0].id);
  const [activeQuiz, setActiveQuiz] = useState<LessonNode | null>(null);
  const [keyPointsUnit, setKeyPointsUnit] = useState<UnitData | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'contact' | 'about' | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [exploreNav, setExploreNav] = useState<{
    subTab: 'words' | 'pinyin' | 'book' | 'schema';
    topic: string;
    nonce: number;
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  const handleSelectMenuTopic = (topic: MenuTopicKey) => {
    setActiveTab('explore');
    setExploreNav({ subTab: 'book', topic, nonce: Date.now() });
  };

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const recordStudyActivity = (prev: UserProgress, addXp: number, addMinutes = 0): UserProgress => {
    const today = todayKey();
    const studyDates = prev.studyDates.includes(today)
      ? prev.studyDates
      : [...prev.studyDates, today];

    let streakDays = prev.streakDays;
    if (prev.lastStudyDate !== today) {
      if (prev.lastStudyDate) {
        const last = new Date(`${prev.lastStudyDate}T00:00:00`).getTime();
        const now = new Date(`${today}T00:00:00`).getTime();
        const diffDays = Math.round((now - last) / 86_400_000);
        streakDays = diffDays === 1 ? prev.streakDays + 1 : 1;
      } else {
        streakDays = 1;
      }
    }

    return {
      ...prev,
      totalXp: prev.totalXp + addXp,
      studyMinutes: prev.studyMinutes + addMinutes,
      lastStudyDate: today,
      studyDates,
      streakDays: Math.max(1, streakDays),
    };
  };

  const handleLessonComplete = (result: {
    lessonId: string;
    xpEarned: number;
    accuracy: number;
    durationMinutes: number;
    vocabIds: string[];
    unlockedCardId: string | null;
  }) => {
    setProgress((prev) => {
      const updated = recordStudyActivity(prev, result.xpEarned, result.durationMinutes);
      const completedLessonIds = updated.completedLessonIds.includes(result.lessonId)
        ? updated.completedLessonIds
        : [...updated.completedLessonIds, result.lessonId];
      const learnedVocabIds = Array.from(new Set([...updated.learnedVocabIds, ...result.vocabIds]));
      const unlockedCardIds =
        result.unlockedCardId && !updated.unlockedCardIds.includes(result.unlockedCardId)
          ? [...updated.unlockedCardIds, result.unlockedCardId]
          : updated.unlockedCardIds;
      return {
        ...updated,
        completedLessonIds,
        learnedVocabIds,
        unlockedCardIds,
      };
    });
  };

  const handleMarkUnitPrimerDone = (unit: UnitData) => {
    const primer = unit.lessons.find((l) => l.isPrimer);
    if (!primer) return;
    setProgress((prev) => {
      const isNew = !prev.completedLessonIds.includes(primer.id);
      const base = isNew ? recordStudyActivity(prev, primer.xpReward, 1) : prev;
      return {
        ...base,
        completedLessonIds: isNew
          ? [...base.completedLessonIds, primer.id]
          : base.completedLessonIds,
        learnedVocabIds: Array.from(new Set([...base.learnedVocabIds, ...primer.vocabIds])),
      };
    });
  };

  const handleLangMode = (mode: LangDisplayMode) =>
    setProgress((prev) => ({ ...prev, langMode: mode }));

  const handleAudioEngine = (engine: AudioEngine) =>
    setProgress((prev) => ({ ...prev, audioEngine: engine }));

  const handleSaveCustomPhrase = (phrase: PhraseEntry) =>
    setProgress((prev) => ({
      ...prev,
      customPhrases: [phrase, ...prev.customPhrases],
    }));

  const handleDeleteCustomPhrase = (id: string) =>
    setProgress((prev) => ({
      ...prev,
      customPhrases: prev.customPhrases.filter((p) => p.id !== id),
    }));

  const handleMarkWordsLearned = (ids: string[]) =>
    setProgress((prev) => ({
      ...prev,
      learnedVocabIds: Array.from(new Set([...prev.learnedVocabIds, ...ids])),
    }));

  const langMode = progress.langMode;

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2A211B] flex flex-col lg:flex-row">
      {/* ========================
          DESKTOP SIDEBAR RAIL (Dark Espresso matching reference nav)
         ======================== */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:fixed lg:inset-y-0 bg-[#231B16] chrome-rail text-[#F5EFE7] px-4 py-5 justify-between z-30 overflow-y-auto border-r border-white/5">
        <div>
          {/* Single-element Brand Lockup */}
          <div className="flex items-center gap-2.5 px-2 mb-6">
            <PandaMascot pose="portrait" className="w-10 h-10 shrink-0" />
            <span className="font-myanmar font-bold text-base tracking-tight text-white whitespace-nowrap truncate">
              ခယ်ႏ · တရုတ်စကား
            </span>
          </div>

          <nav className="space-y-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors min-h-[44px] ${
                    active
                      ? 'bg-white/12 text-white font-semibold'
                      : 'text-[#B4A89D] hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <NavIcon id={item.id} active={active} color={item.activeColor} />
                  <span className="font-myanmar text-sm whitespace-nowrap truncate">
                    {langMode === 'pao'
                      ? item.label.pao
                      : langMode === 'burmese'
                        ? item.label.my
                        : `${item.label.pao} · ${item.label.my}`}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Desktop Quick Menu (မီနူး) */}
          <div className="mt-5 pt-4 border-t border-white/10">
            <div className="px-3 mb-2 text-[11px] font-myanmar font-semibold text-[#9E9185] tracking-wide">
              မီနူး
            </div>
            <div className="space-y-0.5">
              {MENU_CATEGORY_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === 'explore' && exploreNav?.topic === item.id;
                const count = countForMenuTopic(item.id, progress.customPhrases.length);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectMenuTopic(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors min-h-[38px] ${
                      active
                        ? 'bg-white/12 text-white font-semibold'
                        : 'text-[#CFC3B5] hover:bg-white/6 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" style={{ color: item.accent }} />
                      <span className="font-myanmar truncate">
                        {langMode === 'pao' ? item.labelPao : item.labelMy}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#9E9185] tabular-nums shrink-0">{count}</span>
                  </button>
                );
              })}

              <div className="my-2 border-t border-white/8" />

              {/* Share & Download inside Desktop Menu */}
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-[#CFC3B5] hover:bg-white/6 hover:text-white transition-colors min-h-[38px]"
              >
                <Share2 className="w-4 h-4 shrink-0 text-[#4CC37A]" />
                <span className="font-myanmar truncate">
                  {langMode === 'pao' ? 'မျှဝေႏ (Share)' : 'မျှဝေရန် (Share)'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setDownloadOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-[#CFC3B5] hover:bg-white/6 hover:text-white transition-colors min-h-[38px]"
              >
                <Download className="w-4 h-4 shrink-0 text-[#F7C948]" />
                <span className="font-myanmar truncate">
                  {langMode === 'pao' ? 'ဒေါင်းလုဒ် (APK)' : 'ဒေါင်းလုဒ် (Download)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setInfoModal('contact')}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-[#CFC3B5] hover:bg-white/6 hover:text-white transition-colors min-h-[38px]"
              >
                <Mail className="w-4 h-4 shrink-0 text-[#6CC2ED]" />
                <span className="font-myanmar truncate">
                  {langMode === 'pao' ? 'ဆက်သွယ်ႏရန်ႏ' : 'ဆက်သွယ်ရန်'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('about')}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-[#CFC3B5] hover:bg-white/6 hover:text-white transition-colors min-h-[38px]"
              >
                <Info className="w-4 h-4 shrink-0 text-[#F7C948]" />
                <span className="font-myanmar truncate">
                  {langMode === 'pao' ? 'ဆော့ဝဲခရာႏ' : 'အကြောင်း'}
                </span>
              </button>

              {/* Light / Dark Mode Toggle inside Desktop Menu */}
              <div className="pt-2.5">
                <div className="grid grid-cols-2 gap-1 p-1 bg-white/8 rounded-xl" role="group" aria-label="Theme mode">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    aria-pressed={theme === 'light'}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                      theme === 'light'
                        ? 'bg-[#F59E2D] text-[#231B16] font-bold'
                        : 'text-[#B4A89D] hover:text-white'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    aria-pressed={theme === 'dark'}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                      theme === 'dark'
                        ? 'bg-[#F59E2D] text-[#231B16] font-bold'
                        : 'text-[#B4A89D] hover:text-white'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats & Quick Language Toggle */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between px-2 text-sm tabular-nums">
            <span className="flex items-center gap-1.5 text-[#F7C948] font-semibold">
              <Trophy className="w-4 h-4" />
              {progress.totalXp} XP
            </span>
            <span className="flex items-center gap-1.5 text-[#F5855B] font-semibold">
              <Flame className="w-4 h-4" />
              {progress.streakDays}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-white/8 rounded-xl">
            {(
              [
                { id: 'both', label: '၂ မျိုး' },
                { id: 'pao', label: 'ပအိုဝ်ႏ' },
                { id: 'burmese', label: 'မြန်မာ' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleLangMode(opt.id)}
                className={`py-1.5 rounded-lg text-[11px] font-myanmar font-medium transition-colors whitespace-nowrap ${
                  langMode === opt.id
                    ? 'bg-[#F59E2D] text-[#231B16] font-bold'
                    : 'text-[#B4A89D] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ========================
          MAIN CONTENT WRAPPER
         ======================== */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Mobile Top Bar */}
        {activeTab !== 'profile' ? (
          <header className="lg:hidden sticky top-0 z-30 h-13 bg-[#FDFBF7]/92 backdrop-blur-md px-3 flex items-center justify-between gap-1.5 border-b border-[#F2ECE3]/80">
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#231B16] dark:bg-[#2B231E] dark:border dark:border-[#3A3029] text-white text-xs font-myanmar font-semibold min-h-[38px] active:scale-[0.97] transition-transform"
              >
                <Menu className="w-4 h-4" />
                <span>မီနူး</span>
              </button>
              <div className="flex items-center gap-1 text-[#D99B16] font-bold text-xs tabular-nums">
                <Trophy className="w-3.5 h-3.5" />
                <span>{progress.totalXp}</span>
              </div>
              <div className="hidden xs:flex sm:flex items-center gap-0.5 text-[#E6633E] font-bold text-xs tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                <span>{progress.streakDays}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleLangMode(
                  langMode === 'both' ? 'pao' : langMode === 'pao' ? 'burmese' : 'both',
                )
              }
              className="text-[11px] font-myanmar font-semibold text-[#5C5047] hover:text-[#2A211B] whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg bg-[#F2ECE3] min-h-[34px]"
            >
              {langMode === 'both'
                ? '၂ မျိုး'
                : langMode === 'pao'
                  ? 'ပအိုဝ်ႏ'
                  : 'မြန်မာ'}
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                aria-label="Share app"
                title="မျှဝေရန် (Share)"
                className="w-9 h-9 rounded-xl bg-[#F2ECE3] hover:bg-[#E7DDD0] text-[#2A211B] flex items-center justify-center active:scale-[0.96] transition-transform"
              >
                <Share2 className="w-4 h-4 text-[#217845]" />
              </button>
              <button
                type="button"
                onClick={() => setDownloadOpen(true)}
                aria-label="Download app or phrasebook"
                title="ဒေါင်းလုဒ် (Download)"
                className="w-9 h-9 rounded-xl bg-[#FFF4E0] border border-[#F2D2A2] text-[#C9760E] flex items-center justify-center active:scale-[0.96] transition-transform"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </header>
        ) : (
          <div className="lg:hidden fixed top-3 right-3 z-30 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="Share app"
              className="w-[38px] h-[38px] rounded-xl bg-[#231B16]/88 text-white flex items-center justify-center shadow-sm backdrop-blur-sm active:scale-[0.96] transition-transform"
            >
              <Share2 className="w-4 h-4 text-[#4CC37A]" />
            </button>
            <button
              type="button"
              onClick={() => setDownloadOpen(true)}
              aria-label="Download app or phrasebook"
              className="w-[38px] h-[38px] rounded-xl bg-[#231B16]/88 text-white flex items-center justify-center shadow-sm backdrop-blur-sm active:scale-[0.96] transition-transform"
            >
              <Download className="w-4 h-4 text-[#F7C948]" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#231B16]/90 text-white text-xs font-myanmar font-semibold shadow-sm backdrop-blur-sm min-h-[38px]"
            >
              <Menu className="w-4 h-4" />
              <span>မီနူး</span>
            </button>
          </div>
        )}

        {/* Active View */}
        <main className="flex-1 lg:pt-6">
          {activeTab === 'learn' && (
            <LearnView
              activeUnitId={activeUnitId}
              onSelectUnit={setActiveUnitId}
              completedLessonIds={progress.completedLessonIds}
              langMode={langMode}
              audioEngine={progress.audioEngine}
              onOpenLesson={(lesson) => setActiveQuiz(lesson)}
              onOpenKeyPoints={(unit) => setKeyPointsUnit(unit)}
            />
          )}

          {activeTab === 'talk' && (
            <TalkView
              langMode={langMode}
              audioEngine={progress.audioEngine}
              onSaveCustomPhrase={handleSaveCustomPhrase}
              onEarnXp={(xp) => setProgress((prev) => recordStudyActivity(prev, xp, 0))}
            />
          )}

          {activeTab === 'explore' && (
            <ExploreView
              langMode={langMode}
              audioEngine={progress.audioEngine}
              learnedVocabIds={progress.learnedVocabIds}
              customPhrases={progress.customPhrases}
              navRequest={exploreNav}
              onDeleteCustomPhrase={handleDeleteCustomPhrase}
              onMarkWordsLearned={handleMarkWordsLearned}
              onStartQuickQuiz={(lesson) => setActiveQuiz(lesson)}
              onJumpToUnit={(unitId) => {
                setActiveUnitId(unitId);
                setActiveTab('learn');
              }}
              onNotify={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              progress={progress}
              onUpdateName={(name) => setProgress((prev) => ({ ...prev, displayName: name }))}
              onChangeLangMode={handleLangMode}
              onChangeAudioEngine={handleAudioEngine}
              onToggleSfx={() =>
                setProgress((prev) => ({ ...prev, soundEffects: !prev.soundEffects }))
              }
              onResetProgress={() => setProgress(createDefaultProgress())}
            />
          )}
        </main>
      </div>

      {/* ========================
          MOBILE BOTTOM TAB BAR (Dark Espresso, matching all 4 screenshots)
         ======================== */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#231B16] chrome-rail border-t border-white/10 pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="flex flex-col items-center justify-center min-h-[48px] px-1 transition-opacity"
              >
                <NavIcon id={item.id} active={active} color={item.activeColor} />
                <span
                  className={`font-myanmar text-[10px] mt-1 leading-none whitespace-nowrap truncate max-w-full ${
                    active ? 'text-white font-semibold' : 'text-[#9B8F85]'
                  }`}
                >
                  {langMode === 'burmese' ? item.label.my : item.label.pao}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Unit Key Points / Lesson 0 Modal */}
      {keyPointsUnit && (
        <PrimerModal
          title={keyPointsUnit.title}
          subtitle={UI.learn.keyPoints}
          phrases={keyPointsUnit.vocabIds
            .map((id) => PHRASE_MAP[id])
            .filter((p): p is PhraseEntry => Boolean(p))}
          langMode={langMode}
          audioEngine={progress.audioEngine}
          onClose={() => setKeyPointsUnit(null)}
          onMarkStudied={() => handleMarkUnitPrimerDone(keyPointsUnit)}
          onStartQuiz={() => {
            const firstQuiz = keyPointsUnit.lessons.find((l) => !l.isPrimer);
            handleMarkUnitPrimerDone(keyPointsUnit);
            setKeyPointsUnit(null);
            if (firstQuiz) setActiveQuiz(firstQuiz);
          }}
        />
      )}

      {/* Fullscreen Interactive Quiz Overlay */}
      {activeQuiz && (
        <QuizSession
          lesson={activeQuiz}
          langMode={langMode}
          audioEngine={progress.audioEngine}
          soundEffects={progress.soundEffects}
          showPronHints={progress.showPronunciationHints}
          onTogglePronHints={() =>
            setProgress((prev) => ({
              ...prev,
              showPronunciationHints: !prev.showPronunciationHints,
            }))
          }
          onClose={() => setActiveQuiz(null)}
          onComplete={handleLessonComplete}
          alreadyUnlockedCards={progress.unlockedCardIds}
        />
      )}
      {/* Mobile Slide-Over Menu Drawer (မီနူး) */}
      <AppMenuDrawer
        open={menuOpen}
        langMode={langMode}
        theme={theme}
        customPhraseCount={progress.customPhrases.length}
        activeTopic={activeTab === 'explore' ? exploreNav?.topic : undefined}
        onClose={() => setMenuOpen(false)}
        onSelectTopic={handleSelectMenuTopic}
        onChangeTheme={setTheme}
        onOpenShare={() => setShareOpen(true)}
        onOpenDownload={() => setDownloadOpen(true)}
        onOpenContact={() => setInfoModal('contact')}
        onOpenAbout={() => setInfoModal('about')}
      />

      {/* Contact & About Modals (ဆက်သွယ်ရန် / အကြောင်း) */}
      <InfoModal
        mode={infoModal}
        langMode={langMode}
        onClose={() => setInfoModal(null)}
        onSwitchMode={(m) => setInfoModal(m)}
      />

      {/* Share & Download Modals */}
      <ShareModal
        open={shareOpen}
        langMode={langMode}
        onClose={() => setShareOpen(false)}
        onNotify={showToast}
      />
      <DownloadModal
        open={downloadOpen}
        langMode={langMode}
        customPhrases={progress.customPhrases}
        onClose={() => setDownloadOpen(false)}
        onNotify={showToast}
      />

      {/* Inline Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#231B16] text-white text-xs font-myanmar font-semibold shadow-lg border border-white/15 dark:border-[#F59E2D]/60 whitespace-nowrap max-w-[92vw] truncate"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
