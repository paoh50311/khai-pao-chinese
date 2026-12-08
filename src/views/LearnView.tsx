import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeftRight, Volume2, Check, X, BookOpen, Play } from 'lucide-react';
import type { AudioEngine, LangDisplayMode, LessonNode, PhraseEntry, UnitData } from '../types';
import { PHRASE_MAP, UNITS } from '../data/curriculum';
import { UI } from '../data/uiStrings';
import { Bilingual, PronunciationLines } from '../components/BilingualLabel';
import { IsometricTile } from '../components/IsometricTile';
import { PandaMascot } from '../components/PandaMascot';
import { VocabIllustration } from '../components/VocabIllustration';
import { playChineseAudio } from '../utils/audio';

interface LearnViewProps {
  activeUnitId: string;
  onSelectUnit: (unitId: string) => void;
  completedLessonIds: string[];
  langMode: LangDisplayMode;
  audioEngine: AudioEngine;
  onOpenLesson: (lesson: LessonNode) => void;
  onOpenKeyPoints: (unit: UnitData) => void;
}

// Gentle horizontal offset winding path matching Screenshot 2
const PATH_OFFSETS = [0, 38, -28, -56, 12];

export function LearnView({
  activeUnitId,
  onSelectUnit,
  completedLessonIds,
  langMode,
  audioEngine,
  onOpenLesson,
  onOpenKeyPoints,
}: LearnViewProps) {
  const [unitPickerOpen, setUnitPickerOpen] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const unit = UNITS.find((u) => u.id === activeUnitId) ?? UNITS[0];
  const primerLesson = unit.lessons.find((l) => l.isPrimer);
  const mainLessons = unit.lessons.filter((l) => !l.isPrimer);
  const firstUnfinishedId =
    mainLessons.find((l) => !completedLessonIds.includes(l.id))?.id ?? mainLessons[0]?.id;

  const unitPhrases: PhraseEntry[] = unit.vocabIds
    .map((id) => PHRASE_MAP[id])
    .filter((p): p is PhraseEntry => Boolean(p));

  const handleQuickSpeak = async (phrase: PhraseEntry) => {
    setSpeakingId(phrase.id);
    await playChineseAudio(phrase.chinese.simplified, { speed: 'normal', engine: audioEngine });
    setSpeakingId(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 lg:px-8 pt-2 pb-24 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT / PRIMARY COLUMN: Unit Banner + Winding Isometric Path */}
        <div className="lg:col-span-7 flex flex-col">
          {/* Vibrant Unit Header Banner (matching Screenshot 2) */}
          <div
            className="rounded-2xl p-4 sm:p-5 text-white shadow-sm flex items-center justify-between gap-4 border-b-4"
            style={{
              background: `linear-gradient(135deg, ${unit.accentFrom}, ${unit.accentTo})`,
              borderBottomColor: 'rgba(0,0,0,0.16)',
            }}
          >
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-sm font-medium text-white/95">
                <span className="font-display font-bold text-lg tracking-tight">{unit.levelLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold">
                  {UI.learn.unit.pao} {unit.unitNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-xs text-white/85">
                  <Bilingual text={UI.learn.learnFreely} mode={langMode} inline />
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold mt-1 text-balance leading-snug">
                <Bilingual text={unit.title} mode={langMode} inline myClassName="text-white/90 font-medium" />
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setUnitPickerOpen(true)}
              aria-label="Switch unit"
              className="w-12 h-12 rounded-2xl bg-white text-[#2A211B] flex items-center justify-center shrink-0 shadow-sm border-b-2 border-[#DDD2C3] hover:bg-[#FFF9F0] active:translate-y-0.5 transition-transform"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>

          {/* Quick-jump Unit bar (Daily 1-4 + Workplace 5-8) */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            {UNITS.map((u) => {
              const selected = u.id === unit.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onSelectUnit(u.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-myanmar whitespace-nowrap shrink-0 transition-colors border ${
                    selected
                      ? 'bg-[#231B16] text-white border-[#231B16] font-semibold'
                      : 'bg-white text-[#5C5047] border-[#E8DFD3] hover:border-[#F59E2D]'
                  }`}
                >
                  U{u.unitNumber} · {langMode === 'burmese' ? u.title.my : u.title.pao}
                </button>
              );
            })}
          </div>

          {/* Lesson 0 — Primer Book Tile */}
          {primerLesson && (
            <section className="mt-7 flex flex-col items-center text-center">
              <div className="w-full flex items-center gap-3 mb-2">
                <div className="h-px flex-1 bg-[#EAE0D3]" />
                <span className="text-xs font-medium text-[#8C7E71]">
                  <Bilingual text={UI.learn.lesson} mode={langMode} inline /> 0
                </span>
                <div className="h-px flex-1 bg-[#EAE0D3]" />
              </div>
              <h2 className="text-base sm:text-lg font-display font-semibold text-[#5E5248] mb-3">
                <Bilingual text={primerLesson.title} mode={langMode} inline />
              </h2>
              <button
                type="button"
                onClick={() => onOpenKeyPoints(unit)}
                className="group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E2D] rounded-2xl p-2"
              >
                <div className="transition-transform duration-150 group-hover:-translate-y-1 group-active:translate-y-0.5">
                  <IsometricTile
                    icon="book"
                    state={completedLessonIds.includes(primerLesson.id) ? 'completed' : 'active'}
                  />
                </div>
                <span className="text-xs text-[#786A5F] mt-1">
                  <Bilingual text={UI.learn.keyPoints} mode={langMode} inline />
                </span>
              </button>
            </section>
          )}

          {/* Lesson 1+ — Winding Isometric Stepping-Stone Path */}
          <section className="mt-8 flex flex-col items-center">
            <div className="w-full flex items-center gap-3 mb-2">
              <div className="h-px flex-1 bg-[#EAE0D3]" />
              <span className="text-xs font-medium text-[#8C7E71]">
                <Bilingual text={UI.learn.lesson} mode={langMode} inline /> 1–{mainLessons.length}
              </span>
              <div className="h-px flex-1 bg-[#EAE0D3]" />
            </div>

            <h2 className="text-base sm:text-lg font-display font-semibold text-[#5E5248] mb-4 text-center">
              <Bilingual text={mainLessons[0]?.title ?? unit.title} mode={langMode} inline />
            </h2>

            {/* Interactive Panda Cici Speech Callout (matching Screenshot 2) */}
            <button
              type="button"
              onClick={() => onOpenKeyPoints(unit)}
              className="w-full max-w-md flex items-center gap-3 mb-5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E2D] rounded-2xl p-1"
            >
              <div className="shrink-0 transition-transform duration-150 group-hover:scale-105">
                <PandaMascot pose="neutral" className="w-22 h-24 sm:w-24 sm:h-26" />
              </div>
              <div className="flex-1 bg-white border border-[#E2D8CA] rounded-2xl px-4 py-3 text-xs sm:text-[13px] text-[#3E332B] leading-relaxed group-hover:border-[#F59E2D] transition-colors">
                <Bilingual
                  text={UI.learn.tapMascot}
                  mode={langMode}
                  myClassName="text-[#786A5F] mt-1 text-[11px] sm:text-xs"
                />
              </div>
            </button>

            {/* Winding Isometric Nodes */}
            <div className="w-full flex flex-col items-center gap-2 py-2">
              {mainLessons.map((lesson, idx) => {
                const isDone = completedLessonIds.includes(lesson.id);
                const isActive = lesson.id === firstUnfinishedId;
                const state: 'active' | 'completed' | 'available' = isDone
                  ? 'completed'
                  : isActive
                    ? 'active'
                    : 'available';
                const xOffset = PATH_OFFSETS[idx % PATH_OFFSETS.length];
                const nextOffset =
                  idx + 1 < mainLessons.length ? PATH_OFFSETS[(idx + 1) % PATH_OFFSETS.length] : null;

                return (
                  <div key={lesson.id} className="flex flex-col items-center w-full">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson)}
                      style={{ transform: `translateX(${xOffset}px)` }}
                      className="group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E2D] rounded-2xl p-1.5"
                    >
                      <div className="transition-transform duration-150 group-hover:-translate-y-1 group-active:translate-y-0.5">
                        <IsometricTile icon={lesson.icon} state={state} />
                      </div>
                      <div className="mt-1 text-center max-w-[200px]">
                        <div className="text-xs sm:text-[13px] font-bold text-[#2A211B] flex items-center justify-center gap-1">
                          {isDone && <Check className="w-3.5 h-3.5 text-[#3BB26B] shrink-0" />}
                          <Bilingual text={lesson.title} mode={langMode} inline />
                        </div>
                        <div className="text-[11px] text-[#8C7E71] tabular-nums">
                          {lesson.questions.length} Q · +{lesson.xpReward} XP
                        </div>
                      </div>
                    </button>

                    {/* Isometric stepping-stone dots connecting nodes */}
                    {nextOffset !== null && (
                      <div className="flex flex-col items-center gap-1.5 my-1" aria-hidden="true">
                        {[0.33, 0.66].map((t, stepIdx) => {
                          const midX = xOffset + (nextOffset - xOffset) * t;
                          return (
                            <svg
                              key={stepIdx}
                              viewBox="0 0 40 22"
                              className="w-8 h-4"
                              style={{ transform: `translateX(${midX}px)` }}
                            >
                              <path
                                d="M20 2 L38 11 L20 20 L2 11 Z"
                                fill={isDone ? '#CBEED9' : '#EFE8DE'}
                                stroke={isDone ? '#8CD4A9' : '#E0D6C8'}
                                strokeWidth="1.5"
                              />
                            </svg>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (Desktop 2-col balance / Mobile below path): Active Unit Vocabulary & Audio Deck */}
        <aside className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-[#2A211B]">
                  <Bilingual text={UI.learn.currentUnitWords} mode={langMode} inline />
                </h3>
                <p className="text-xs text-[#786A5F] mt-0.5">
                  <Bilingual text={UI.learn.tapToHear} mode={langMode} inline />
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenKeyPoints(unit)}
                className="px-3 py-1.5 rounded-xl bg-[#FFF7E8] text-[#B45309] text-xs font-semibold hover:bg-[#FDEBD0] flex items-center gap-1.5 shrink-0 min-h-[36px]"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{unitPhrases.length}</span>
              </button>
            </div>

            <div className="divide-y divide-[#F2ECE3]">
              {unitPhrases.map((phrase) => (
                <button
                  key={phrase.id}
                  type="button"
                  onClick={() => handleQuickSpeak(phrase)}
                  className="w-full py-3 first:pt-1 last:pb-1 flex items-center gap-3 text-left hover:bg-[#FAF6F0] -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FAF6F0] flex items-center justify-center shrink-0">
                    {phrase.illustrationKey && (
                      <VocabIllustration name={phrase.illustrationKey} className="w-9 h-8" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-zh text-base font-bold text-[#2A211B]">
                        {phrase.chinese.simplified}
                      </span>
                      <span className="text-[11px] text-[#8C7E71]">{phrase.chinese.pinyin}</span>
                      <span className="text-xs font-myanmar text-[#5E5248] truncate ml-auto">
                        {langMode === 'burmese' ? phrase.meaning.burmese : phrase.meaning.pao}
                      </span>
                    </div>
                    <PronunciationLines
                      paoPron={phrase.pronunciation.pao}
                      burmesePron={phrase.pronunciation.burmese}
                      mode={langMode}
                      compact
                    />
                  </div>
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      speakingId === phrase.id
                        ? 'bg-[#F59E2D] text-white'
                        : 'text-[#C9760E] bg-[#FFF7E8]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </span>
                </button>
              ))}
            </div>

            {mainLessons[0] && (
              <button
                type="button"
                onClick={() => {
                  const next = mainLessons.find((l) => l.id === firstUnfinishedId) ?? mainLessons[0];
                  onOpenLesson(next);
                }}
                className="mt-5 w-full py-3.5 px-5 rounded-2xl tactile-btn-amber font-semibold text-sm flex items-center justify-center gap-2 min-h-[48px]"
              >
                <Play className="w-4 h-4 fill-current" />
                <Bilingual
                  text={
                    completedLessonIds.includes(firstUnfinishedId)
                      ? UI.learn.reviewLesson
                      : UI.learn.startLesson
                  }
                  mode={langMode}
                  inline
                />
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Unit Switcher Drawer Modal */}
      <AnimatePresence>
        {unitPickerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setUnitPickerOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg bg-[#FDFBF7] rounded-t-3xl sm:rounded-3xl p-5 pb-safe border border-[#E8DFD3] shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#2A211B]">
                  <Bilingual text={UI.learn.switchUnit} mode={langMode} inline />
                </h2>
                <button
                  type="button"
                  onClick={() => setUnitPickerOpen(false)}
                  aria-label="Close"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C5047] hover:bg-[#EFE7DB]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3">
                {UNITS.map((u) => {
                  const totalQuizLessons = u.lessons.filter((l) => !l.isPrimer).length;
                  const doneCount = u.lessons.filter(
                    (l) => !l.isPrimer && completedLessonIds.includes(l.id),
                  ).length;
                  const isCurrent = u.id === unit.id;

                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        onSelectUnit(u.id);
                        setUnitPickerOpen(false);
                      }}
                      className={`w-full text-left rounded-2xl p-4 border-2 transition-colors ${
                        isCurrent
                          ? 'bg-[#FFF7E8] border-[#F59E2D]'
                          : 'bg-white border-[#E8DFD3] hover:border-[#D4C8B8]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-[#786A5F] mb-1">
                        <span className="font-semibold" style={{ color: u.accentTo }}>
                          {u.levelLabel} · {UI.learn.unit.pao} {u.unitNumber}
                        </span>
                        <span className="tabular-nums">
                          {doneCount}/{totalQuizLessons}
                        </span>
                      </div>
                      <div className="text-base font-bold text-[#2A211B]">
                        <Bilingual text={u.title} mode={langMode} inline />
                      </div>
                      <div className="text-xs text-[#786A5F] mt-1">
                        <Bilingual text={u.description} mode={langMode} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
