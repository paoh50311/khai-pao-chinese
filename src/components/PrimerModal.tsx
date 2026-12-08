import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Volume2, Turtle, Play } from 'lucide-react';
import type { AudioEngine, LangDisplayMode, PhraseEntry, BilingualText } from '../types';
import { UI } from '../data/uiStrings';
import { Bilingual, PronunciationLines } from './BilingualLabel';
import { VocabIllustration } from './VocabIllustration';
import { playChineseAudio } from '../utils/audio';

interface PrimerModalProps {
  title: BilingualText;
  subtitle?: BilingualText;
  phrases: PhraseEntry[];
  langMode: LangDisplayMode;
  audioEngine: AudioEngine;
  onClose: () => void;
  onStartQuiz?: () => void;
  onMarkStudied?: () => void;
}

export function PrimerModal({
  title,
  subtitle,
  phrases,
  langMode,
  audioEngine,
  onClose,
  onStartQuiz,
  onMarkStudied,
}: PrimerModalProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);

  const handlePlay = async (phrase: PhraseEntry, speed: 'normal' | 'slow') => {
    setPlayingId(`${phrase.id}:${speed}`);
    await playChineseAudio(phrase.chinese.simplified, { speed, engine: audioEngine });
    setPlayingId(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl max-h-[88vh] bg-[#FDFBF7] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden border border-[#E8DFD3] shadow-2xl"
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-[#EFE7DB] flex items-start justify-between gap-3 bg-white">
          <div>
            <h2 className="text-lg font-bold text-[#2A211B]">
              <Bilingual text={title} mode={langMode} inline />
            </h2>
            {subtitle && (
              <p className="text-xs text-[#786A5F] mt-0.5">
                <Bilingual text={subtitle} mode={langMode} inline />
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C5047] hover:bg-[#F4EEE4] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Syllable & Pronunciation Cards */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {phrases.map((phrase) => (
            <div
              key={phrase.id}
              className="bg-white border border-[#E8DFD3] rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-start gap-3.5">
                {phrase.illustrationKey && (
                  <div className="w-16 h-16 rounded-xl bg-[#FAF6F0] flex items-center justify-center shrink-0">
                    <VocabIllustration name={phrase.illustrationKey} className="w-14 h-12" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-zh text-2xl font-bold text-[#2A211B]">
                      {phrase.chinese.simplified}
                    </span>
                    <span className="text-xs font-medium text-[#8C7E71]">
                      {phrase.chinese.pinyin}
                    </span>
                  </div>
                  <div className="mt-1">
                    <PronunciationLines
                      paoPron={phrase.pronunciation.pao}
                      burmesePron={phrase.pronunciation.burmese}
                      mode={langMode}
                    />
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#3C322B]">
                    <Bilingual
                      text={{ pao: phrase.meaning.pao, my: phrase.meaning.burmese }}
                      mode={langMode}
                      inline
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handlePlay(phrase, 'normal')}
                    aria-label={`Play ${phrase.chinese.simplified}`}
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                      playingId === `${phrase.id}:normal`
                        ? 'bg-[#F59E2D] border-[#D47E10] text-white'
                        : 'bg-[#FFF7E8] border-[#F2CF9B] text-[#C9760E] hover:bg-[#FDEBD0]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlay(phrase, 'slow')}
                    aria-label={`Play ${phrase.chinese.simplified} slowly`}
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                      playingId === `${phrase.id}:slow`
                        ? 'bg-[#2A211B] border-[#2A211B] text-white'
                        : 'bg-[#FAF6F0] border-[#E5DBD0] text-[#5C5047] hover:bg-[#EFE7DB]'
                    }`}
                  >
                    <Turtle className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Syllable-by-syllable table */}
              {phrase.syllables.length > 1 && (
                <div className="pt-2.5 border-t border-[#F2ECE3] flex flex-wrap gap-3">
                  {phrase.syllables.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => playChineseAudio(s.hanzi, { speed: 'normal', engine: audioEngine })}
                      className="text-left px-2.5 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#FFF4E0] transition-colors"
                    >
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-zh text-base font-bold text-[#2A211B]">{s.hanzi}</span>
                        <span className="text-[11px] text-[#8C7E71]">{s.pinyin}</span>
                      </div>
                      <div className="text-[11px] font-myanmar leading-tight mt-0.5">
                        {(langMode === 'both' || langMode === 'pao') && (
                          <div className="text-[#0F766E]">{s.paoPron}</div>
                        )}
                        {(langMode === 'both' || langMode === 'burmese') && (
                          <div className="text-[#B45309]">{s.burmesePron}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {phrase.usageNote && (
                <p className="text-xs text-[#6E6055] pt-2 border-t border-[#F2ECE3]">
                  <Bilingual text={phrase.usageNote} mode={langMode} />
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="p-4 bg-white border-t border-[#EFE7DB] pb-safe flex gap-2.5">
          {onStartQuiz ? (
            <button
              type="button"
              onClick={() => {
                onMarkStudied?.();
                onStartQuiz();
              }}
              className="w-full py-3.5 px-5 rounded-2xl tactile-btn-amber font-semibold text-sm flex items-center justify-center gap-2 min-h-[48px]"
            >
              <Play className="w-4 h-4 fill-current" />
              <Bilingual text={UI.explore.miniQuiz} mode={langMode} inline />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onMarkStudied?.();
                onClose();
              }}
              className="w-full py-3.5 px-5 rounded-2xl tactile-btn-green font-semibold text-sm min-h-[48px]"
            >
              <Bilingual text={UI.quiz.continue} mode={langMode} inline />
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
