import { useState } from 'react';
import {
  Pencil,
  Check,
  Flame,
  CalendarDays,
  Clock,
  Gem,
  Lock,
  Volume2,
  RotateCcw,
  Award,
} from 'lucide-react';
import type { AudioEngine, LangDisplayMode, PhraseEntry, UserProgress } from '../types';
import { PHRASE_ENTRIES, PHRASE_MAP } from '../data/curriculum';
import { UI } from '../data/uiStrings';
import { Bilingual, PronunciationLines } from '../components/BilingualLabel';
import { VocabIllustration } from '../components/VocabIllustration';
import { computeLevel, daysSinceJoined } from '../utils/storage';
import { playChineseAudio } from '../utils/audio';

interface ProfileViewProps {
  progress: UserProgress;
  onUpdateName: (name: string) => void;
  onChangeLangMode: (mode: LangDisplayMode) => void;
  onChangeAudioEngine: (engine: AudioEngine) => void;
  onToggleSfx: () => void;
  onResetProgress: () => void;
}

const SHOWCASE_CARD_IDS = [
  'hello',
  'rice',
  'noodles',
  'dumpling',
  'work',
  'boss',
  'salary',
  'overtime',
  'ask_leave',
  'safety',
  'help',
  'wechat',
  'taxi',
  'hospital',
  'room',
  'happy',
];

export function ProfileView({
  progress,
  onUpdateName,
  onChangeLangMode,
  onChangeAudioEngine,
  onToggleSfx,
  onResetProgress,
}: ProfileViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.displayName);
  const [selectedCard, setSelectedCard] = useState<PhraseEntry | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const langMode = progress.langMode;
  const joinedDays = daysSinceJoined(progress.joinedDate);
  const lvl = computeLevel(progress.totalXp);
  const lvlPct = Math.min(100, Math.round((lvl.currentIntoLevel / lvl.neededForNext) * 100));
  const initial = (progress.displayName.trim()[0] || 'H').toUpperCase();

  const saveName = () => {
    const clean = nameDraft.trim().slice(0, 32);
    if (clean) onUpdateName(clean);
    setEditingName(false);
  };

  return (
    <div className="w-full max-w-5xl mx-auto pb-24 lg:pb-12">
      {/* Soft Coral-Peach Gradient Header (matching Screenshot 3) */}
      <div
        className="profile-hero-banner px-5 lg:px-8 pt-7 pb-10 lg:rounded-3xl lg:mt-4"
        style={{
          background: 'linear-gradient(160deg, #F9B8B0 0%, #FCD6CE 55%, #FDEEE8 100%)',
        }}
      >
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-full bg-[#A83814] border-2 border-[#3E190C]/40 flex items-center justify-center text-white text-3xl font-bold shrink-0">
            {initial}
            <button
              type="button"
              onClick={() => {
                setNameDraft(progress.displayName);
                setEditingName(true);
              }}
              aria-label="Edit display name"
              className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-white border border-[#2A211B] text-[#2A211B] flex items-center justify-center shadow-xs hover:bg-[#FAF6F0]"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveName();
                }}
                className="flex items-center gap-2 max-w-xs"
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  autoFocus
                  className="px-3 py-1.5 rounded-xl bg-white text-base font-bold text-[#2A211B] border border-[#2A211B]/30 w-full focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Save name"
                  className="w-9 h-9 rounded-xl bg-[#231B16] text-white flex items-center justify-center shrink-0"
                >
                  <Check className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <h1 className="text-2xl font-display font-bold text-[#231B16] truncate">
                {progress.displayName}
              </h1>
            )}
            <p className="text-xs sm:text-sm text-[#5C3A32] mt-0.5 tabular-nums">
              <Bilingual text={UI.profile.joinedFor} mode={langMode} inline /> {joinedDays}{' '}
              <Bilingual text={UI.profile.days} mode={langMode} inline />
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Surface */}
      <div className="bg-[#FDFBF7] -mt-5 rounded-t-3xl lg:mt-6 lg:rounded-none px-4 lg:px-2 pt-6 space-y-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Level + Statistics */}
          <div className="lg:col-span-7 space-y-6">
            {/* Current Level Card */}
            <section>
              <h2 className="text-base font-bold text-[#2A211B] mb-2.5">
                <Bilingual text={UI.profile.currentLevel} mode={langMode} inline />
              </h2>
              <div className="bg-white border border-[#E8DFD3] rounded-2xl p-5 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="font-display italic text-sm text-[#786A5F] tabular-nums">
                    Lv.{lvl.level}
                  </div>
                  <div className="text-lg font-bold text-[#2A211B] mt-0.5">
                    <Bilingual
                      text={{ pao: lvl.titlePao, my: lvl.titleMy }}
                      mode={langMode}
                      inline
                    />
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 h-2 bg-[#EFE7DB] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#F59E2D] rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(4, lvlPct)}%` }}
                      />
                    </div>
                    <span className="text-xs text-[#786A5F] tabular-nums shrink-0">
                      {lvl.currentIntoLevel}/{lvl.neededForNext} XP
                    </span>
                  </div>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-[#FFF4DF] border border-[#F5D39D] flex items-center justify-center text-[#D47E10] shrink-0">
                  <Award className="w-7 h-7" />
                </div>
              </div>
            </section>

            {/* Statistics 2x2 Grid (exact match to Screenshot 3) */}
            <section>
              <h2 className="text-base font-bold text-[#2A211B] mb-2.5">
                <Bilingual text={UI.profile.statistics} mode={langMode} inline />
              </h2>
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Flame className="w-5 h-5 text-[#F06D44]" />
                    <span className="font-display italic font-bold text-2xl text-[#2A211B] tabular-nums">
                      {progress.streakDays}
                    </span>
                  </div>
                  <div className="text-xs text-[#786A5F]">
                    <Bilingual text={UI.profile.dayStreak} mode={langMode} />
                  </div>
                </div>

                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarDays className="w-5 h-5 text-[#6D7AE0]" />
                    <span className="font-display italic font-bold text-2xl text-[#2A211B] tabular-nums">
                      {progress.studyDates.length}
                    </span>
                  </div>
                  <div className="text-xs text-[#786A5F]">
                    <Bilingual text={UI.profile.cumulativeDays} mode={langMode} />
                  </div>
                </div>

                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4">
                  <div className="flex items-baseline gap-2 mb-1">
                    <Clock className="w-5 h-5 text-[#49A6E8] self-center" />
                    <span className="font-display italic font-bold text-2xl text-[#2A211B] tabular-nums">
                      {progress.studyMinutes}
                    </span>
                    <span className="text-xs font-myanmar text-[#5C5047]">
                      {langMode === 'burmese' ? UI.profile.minute.my : UI.profile.minute.pao}
                    </span>
                  </div>
                  <div className="text-xs text-[#786A5F]">
                    <Bilingual text={UI.profile.learningDuration} mode={langMode} />
                  </div>
                </div>

                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Gem className="w-5 h-5 text-[#3BB26B]" />
                    <span className="font-display italic font-bold text-2xl text-[#2A211B] tabular-nums">
                      {progress.totalXp}
                    </span>
                  </div>
                  <div className="text-xs text-[#786A5F]">
                    <Bilingual text={UI.profile.totalXp} mode={langMode} />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: Clean Language & Audio Preferences (replacing predatory VIP paywall) */}
          <div className="lg:col-span-5">
            <h2 className="text-base font-bold text-[#2A211B] mb-2.5">
              <Bilingual text={UI.profile.preferences} mode={langMode} inline />
            </h2>
            <div className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-5">
              {/* UI Script selector */}
              <div>
                <div className="text-xs font-semibold text-[#5C5047] mb-2">
                  <Bilingual text={UI.profile.uiScript} mode={langMode} inline />
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F2ECE3] rounded-xl">
                  {(
                    [
                      { id: 'both', label: 'ပအိုဝ်ႏ+မြန်မာ' },
                      { id: 'pao', label: 'ပအိုဝ်ႏ' },
                      { id: 'burmese', label: 'မြန်မာ' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLangMode(opt.id)}
                      className={`py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-myanmar font-semibold transition-colors whitespace-nowrap ${
                        progress.langMode === opt.id
                          ? 'bg-white text-[#2A211B] shadow-xs'
                          : 'text-[#6E6055] hover:text-[#2A211B]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice engine selector */}
              <div>
                <div className="text-xs font-semibold text-[#5C5047] mb-2">
                  <Bilingual text={UI.profile.voiceMode} mode={langMode} inline />
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2ECE3] rounded-xl">
                  <button
                    type="button"
                    onClick={() => onChangeAudioEngine('gemini')}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors ${
                      progress.audioEngine === 'gemini'
                        ? 'bg-white text-[#2A211B] shadow-xs'
                        : 'text-[#6E6055]'
                    }`}
                  >
                    AI Voice (HD)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeAudioEngine('browser')}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors ${
                      progress.audioEngine === 'browser'
                        ? 'bg-white text-[#2A211B] shadow-xs'
                        : 'text-[#6E6055]'
                    }`}
                  >
                    Browser (Fast)
                  </button>
                </div>
              </div>

              {/* Sound effects toggle */}
              <div className="flex items-center justify-between pt-1 border-t border-[#F2ECE3]">
                <span className="text-xs font-semibold text-[#5C5047]">
                  <Bilingual text={UI.profile.sfx} mode={langMode} inline />
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={progress.soundEffects}
                  onClick={onToggleSfx}
                  className={`w-11 h-6 rounded-full transition-colors flex items-center px-0.5 ${
                    progress.soundEffects ? 'bg-[#3BB26B]' : 'bg-[#DED6CA]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      progress.soundEffects ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Reset Progress */}
              <div className="pt-2 border-t border-[#F2ECE3]">
                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#E85A5A] text-white text-xs font-semibold"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#F2ECE3] text-[#4A3F37] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#FDEEEE] hover:text-[#C43D3D] text-[#786A5F] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <Bilingual text={UI.profile.reset} mode={langMode} inline />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* My Cards Collectible Vocabulary Gallery (matching Screenshot 3) */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#2A211B]">
              <Bilingual text={UI.profile.myCards} mode={langMode} inline />
            </h2>
            <span className="text-xs text-[#786A5F] tabular-nums">
              {progress.unlockedCardIds.length}/{PHRASE_ENTRIES.length}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {SHOWCASE_CARD_IDS.map((id) => {
              const phrase = PHRASE_MAP[id];
              if (!phrase) return null;
              const unlocked = progress.unlockedCardIds.includes(id);

              if (!unlocked) {
                return (
                  <div
                    key={id}
                    className="aspect-[4/5] rounded-2xl bg-white border border-[#EAE2D6] flex flex-col items-center justify-center text-[#C4BAB0]"
                  >
                    <Lock className="w-7 h-7" />
                  </div>
                );
              }

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSelectedCard(phrase);
                    playChineseAudio(phrase.chinese.simplified, {
                      speed: 'normal',
                      engine: progress.audioEngine,
                    });
                  }}
                  className="aspect-[4/5] rounded-2xl bg-white border-2 border-[#F5D39D] hover:border-[#F59E2D] p-2.5 flex flex-col items-center justify-between text-center transition-transform active:scale-95"
                >
                  <div className="flex-1 flex items-center justify-center">
                    {phrase.illustrationKey && (
                      <VocabIllustration name={phrase.illustrationKey} className="w-16 h-13" />
                    )}
                  </div>
                  <div>
                    <div className="font-zh text-base font-bold text-[#2A211B]">
                      {phrase.chinese.simplified}
                    </div>
                    <div className="text-[10px] text-[#8C7E71]">{phrase.chinese.pinyin}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedCard && (
            <div className="mt-4 bg-[#FFF7E8] border border-[#F5D39D] rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {selectedCard.illustrationKey && (
                  <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shrink-0">
                    <VocabIllustration name={selectedCard.illustrationKey} className="w-12 h-10" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-zh text-xl font-bold text-[#2A211B]">
                    {selectedCard.chinese.simplified}{' '}
                    <span className="text-xs font-sans font-normal text-[#786A5F]">
                      {selectedCard.chinese.pinyin}
                    </span>
                  </div>
                  <PronunciationLines
                    paoPron={selectedCard.pronunciation.pao}
                    burmesePron={selectedCard.pronunciation.burmese}
                    mode={langMode}
                    compact
                  />
                  <div className="text-xs text-[#4A3F37] mt-0.5">
                    <Bilingual
                      text={{ pao: selectedCard.meaning.pao, my: selectedCard.meaning.burmese }}
                      mode={langMode}
                      inline
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  playChineseAudio(selectedCard.chinese.simplified, {
                    speed: 'normal',
                    engine: progress.audioEngine,
                  })
                }
                aria-label="Replay sound"
                className="w-11 h-11 rounded-xl bg-[#F59E2D] text-white flex items-center justify-center shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
