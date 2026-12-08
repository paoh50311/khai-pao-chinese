import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Volume2,
  CheckCircle2,
  XCircle,
  Mic,
  Square,
  ArrowRight,
  RotateCcw,
  Turtle,
  Trophy,
  Flame,
  Sparkles,
} from 'lucide-react';
import type { AudioEngine, LangDisplayMode, LessonNode, PhraseEntry, QuizQuestion } from '../types';
import { PHRASE_MAP } from '../data/curriculum';
import { UI } from '../data/uiStrings';
import { PandaMascot } from './PandaMascot';
import { VocabIllustration } from './VocabIllustration';
import { Bilingual, PronunciationLines } from './BilingualLabel';
import { playChineseAudio, playSfx, prefetchChineseAudio, stopCurrentSpeech } from '../utils/audio';

interface QuizSessionProps {
  lesson: LessonNode;
  langMode: LangDisplayMode;
  audioEngine: AudioEngine;
  soundEffects: boolean;
  showPronHints: boolean;
  onTogglePronHints: () => void;
  onClose: () => void;
  onComplete: (result: {
    lessonId: string;
    xpEarned: number;
    accuracy: number;
    durationMinutes: number;
    vocabIds: string[];
    unlockedCardId: string | null;
  }) => void;
  alreadyUnlockedCards: string[];
}

type FeedbackState = null | {
  isCorrect: boolean;
  answerPhrase?: PhraseEntry;
  answerChinese: string;
  answerPinyin: string;
  answerPaoPron: string;
  answerMyPron: string;
  answerMeaningPao: string;
  answerMeaningMy: string;
  spokenHeard?: string;
  spokenScore?: number;
};

export function QuizSession({
  lesson,
  langMode,
  audioEngine,
  soundEffects,
  showPronHints,
  onTogglePronHints,
  onClose,
  onComplete,
  alreadyUnlockedCards,
}: QuizSessionProps) {
  const [queue, setQueue] = useState<QuizQuestion[]>(() => [...lesson.questions]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [firstPassCorrect, setFirstPassCorrect] = useState(0);
  const [firstPassTotal] = useState(lesson.questions.length);
  const [isSpeaking, setIsSpeaking] = useState<'normal' | 'slow' | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [finished, setFinished] = useState(false);
  const [unlockedCard, setUnlockedCard] = useState<PhraseEntry | null>(null);

  // Speaking practice state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number>(Date.now());

  const currentQ = queue[currentIdx];
  const progressPct = finished
    ? 100
    : Math.min(100, Math.round((currentIdx / Math.max(1, queue.length)) * 100));

  // Prefetch lesson words for instant audio playback
  useEffect(() => {
    const texts = lesson.vocabIds
      .map((id) => PHRASE_MAP[id]?.chinese.simplified)
      .filter((t): t is string => Boolean(t));
    prefetchChineseAudio(texts, audioEngine);
    return () => {
      stopCurrentSpeech();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, [lesson.vocabIds, audioEngine]);

  const speak = async (text: string, speed: 'normal' | 'slow' = 'normal') => {
    if (!text) return;
    setIsSpeaking(speed);
    await playChineseAudio(text, { speed, engine: audioEngine });
    setIsSpeaking(null);
  };

  // Auto-play audio for listening / sentence_order / repeat_speak questions
  useEffect(() => {
    if (!currentQ || finished) return;
    const textToPlay =
      currentQ.chineseSentence || PHRASE_MAP[currentQ.targetId]?.chinese.simplified || '';
    if (
      currentQ.type === 'listen_picture' ||
      currentQ.type === 'listen_hanzi' ||
      currentQ.type === 'sentence_order' ||
      currentQ.type === 'repeat_speak'
    ) {
      const t = window.setTimeout(() => {
        speak(textToPlay, 'normal');
      }, 220);
      return () => window.clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, finished]);

  const handleSelectOption = (id: string, shouldSpeak: boolean) => {
    if (feedback) return;
    setSelectedId(id);
    playSfx('tap', soundEffects);
    if (shouldSpeak) {
      const p = PHRASE_MAP[id];
      if (p) speak(p.chinese.simplified, 'normal');
    }
  };

  const handleAddWordChip = (wordId: string, instanceIndex: number) => {
    if (feedback) return;
    const key = `${wordId}::${instanceIndex}`;
    if (orderedIds.includes(key)) return;
    setOrderedIds((prev) => [...prev, key]);
    playSfx('tap', soundEffects);
    const p = PHRASE_MAP[wordId];
    if (p) speak(p.chinese.simplified, 'normal');
  };

  const handleRemoveWordChip = (key: string) => {
    if (feedback) return;
    playSfx('tap', soundEffects);
    setOrderedIds((prev) => prev.filter((k) => k !== key));
  };

  const canCheck =
    !feedback &&
    currentQ &&
    (currentQ.type === 'sentence_order'
      ? orderedIds.length > 0
      : currentQ.type === 'repeat_speak'
        ? false
        : selectedId !== null);

  const registerOutcome = (isCorrect: boolean, fb: FeedbackState) => {
    setFeedback(fb);
    if (isCorrect) {
      playSfx('correct', soundEffects);
      setCombo((c) => {
        const next = c + 1;
        setBestCombo((b) => Math.max(b, next));
        return next;
      });
      if (!currentQ.isMistakeRetry) {
        setFirstPassCorrect((n) => n + 1);
      }
    } else {
      playSfx('wrong', soundEffects);
      setCombo(0);
      // Queue mistake retry at the end just like the reference video!
      setQueue((prev) => {
        const retryItem: QuizQuestion = {
          ...currentQ,
          id: `${currentQ.id}-retry-${prev.length}`,
          isMistakeRetry: true,
        };
        return [...prev, retryItem];
      });
    }
  };

  const handleCheck = () => {
    if (!currentQ || feedback) return;

    if (currentQ.type === 'sentence_order') {
      const userOrder = orderedIds.map((k) => k.split('::')[0]);
      const expected = currentQ.correctOrderIds ?? [];
      const isCorrect =
        userOrder.length === expected.length && userOrder.every((id, i) => id === expected[i]);
      registerOutcome(isCorrect, {
        isCorrect,
        answerChinese: currentQ.chineseSentence || '',
        answerPinyin: currentQ.pinyinSentence || '',
        answerPaoPron: currentQ.paoPronSentence || '',
        answerMyPron: currentQ.burmesePronSentence || '',
        answerMeaningPao: currentQ.meaningSentence?.pao || '',
        answerMeaningMy: currentQ.meaningSentence?.my || '',
      });
      return;
    }

    const correctId = currentQ.correctOptionId || currentQ.targetId;
    const isCorrect = selectedId === correctId;
    const phrase = PHRASE_MAP[correctId];
    if (!phrase) return;

    registerOutcome(isCorrect, {
      isCorrect,
      answerPhrase: phrase,
      answerChinese: phrase.chinese.simplified,
      answerPinyin: phrase.chinese.pinyin,
      answerPaoPron: phrase.pronunciation.pao,
      answerMyPron: phrase.pronunciation.burmese,
      answerMeaningPao: phrase.meaning.pao,
      answerMeaningMy: phrase.meaning.burmese,
    });
  };

  const finishLesson = () => {
    stopCurrentSpeech();
    playSfx('complete', soundEffects);
    const elapsedMin = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 60000));
    const acc = Math.round((firstPassCorrect / Math.max(1, firstPassTotal)) * 100);
    const candidateId = lesson.vocabIds.find((id) => !alreadyUnlockedCards.includes(id)) ?? null;
    setUnlockedCard(candidateId ? PHRASE_MAP[candidateId] ?? null : null);
    setFinished(true);
    onComplete({
      lessonId: lesson.id,
      xpEarned: lesson.xpReward,
      accuracy: acc,
      durationMinutes: elapsedMin,
      vocabIds: lesson.vocabIds,
      unlockedCardId: candidateId,
    });
  };

  const handleAdvance = () => {
    stopCurrentSpeech();
    setFeedback(null);
    setSelectedId(null);
    setOrderedIds([]);
    setSpeechError(null);
    if (currentIdx + 1 >= queue.length) {
      finishLesson();
    } else {
      setCurrentIdx((i) => i + 1);
    }
  };

  // Microphone speaking practice (uses MediaRecorder -> Gemini transcribe with graceful browser fallback)
  const toggleRecording = async () => {
    if (!currentQ) return;
    setSpeechError(null);

    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    stopCurrentSpeech();
    const targetChinese =
      currentQ.chineseSentence || PHRASE_MAP[currentQ.targetId]?.chinese.simplified || '';

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setSpeechError(
        langMode === 'pao'
          ? 'မိုက်ခရိုဖုန်းသုံꩻလꩻတဝ်း — နျꩻခလုတ်ကာႏလွေꩻနွောင်ꩻဒျာႏ။'
          : 'မိုက်ခရိုဖုန်း အသုံးမပြုနိုင်ပါ — ညာဘက်မြှားကိုနှိပ်ပြီး ဆက်သွားနိုင်ပါသည်။',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 400) {
          setSpeechError(
            langMode === 'pao'
              ? 'အငဝ်းဒွေါင်ႏငါႏ — နျꩻစမ်ꩻဒေါ့ꩻချာယင်းသွော့။'
              : 'အသံတိုလွန်းပါသည် — ထပ်မံနှိပ်၍ ကျယ်ကျယ်ပြောကြည့်ပါ။',
          );
          return;
        }
        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('FileReader error'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType, targetChinese }),
          });
          if (!res.ok) {
            const errData = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(errData.error || 'Could not evaluate audio');
          }
          const data = (await res.json()) as { heard: string; score: number; passed: boolean };
          registerOutcome(data.passed, {
            isCorrect: data.passed,
            answerChinese: targetChinese,
            answerPinyin: currentQ.pinyinSentence || '',
            answerPaoPron: currentQ.paoPronSentence || '',
            answerMyPron: currentQ.burmesePronSentence || '',
            answerMeaningPao: currentQ.meaningSentence?.pao || '',
            answerMeaningMy: currentQ.meaningSentence?.my || '',
            spokenHeard: data.heard,
            spokenScore: data.score,
          });
        } catch (err) {
          setSpeechError(
            err instanceof Error
              ? err.message
              : 'အသံစစ်ဆေး၍မရပါ — ထပ်စမ်းကြည့်ပါ သို့မဟုတ် ဆက်သွားပါ။',
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
      // Auto-stop after 6 seconds so learners don't get stuck recording
      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setIsRecording(false);
        }
      }, 6000);
    } catch {
      setSpeechError(
        langMode === 'pao'
          ? 'ခွင်ꩻပျုသွော့မိုက်ခရိုဖုန်း မွေးတဝ်း နျꩻမြှားကာႏလွေꩻ။'
          : 'မိုက်ခရိုဖုန်းခွင့်ပြုချက် မရှိပါ — ညာဘက်မြှားကိုနှိပ်ပြီး ဆက်သွားနိုင်ပါသည်။',
      );
    }
  };

  // ========================
  // COMPLETION CELEBRATION VIEW
  // ========================
  if (finished) {
    const accuracy = Math.round((firstPassCorrect / Math.max(1, firstPassTotal)) * 100);
    return (
      <div className="fixed inset-0 z-50 bg-[#FDFBF7] flex flex-col items-center justify-center p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md flex flex-col items-center text-center"
        >
          <PandaMascot pose="happy" className="w-36 h-36 mb-2" />
          <h2 className="text-2xl font-bold text-[#2A211B] mb-1">
            <Bilingual text={UI.quiz.lessonComplete} mode={langMode} myClassName="text-base font-medium text-[#786A5F] mt-1" />
          </h2>

          {/* Stats 3-column strip */}
          <div className="grid grid-cols-3 gap-3 w-full mt-6">
            <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3.5">
              <div className="flex items-center justify-center gap-1 text-[#F59E2D] mb-1">
                <Trophy className="w-4 h-4" />
                <span className="text-xl font-bold tabular-nums">+{lesson.xpReward}</span>
              </div>
              <div className="text-[11px] text-[#786A5F]">
                <Bilingual text={UI.quiz.xpEarned} mode={langMode} />
              </div>
            </div>
            <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3.5">
              <div className="flex items-center justify-center gap-1 text-[#3BB26B] mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xl font-bold tabular-nums">{accuracy}%</span>
              </div>
              <div className="text-[11px] text-[#786A5F]">
                <Bilingual text={UI.quiz.accuracy} mode={langMode} />
              </div>
            </div>
            <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3.5">
              <div className="flex items-center justify-center gap-1 text-[#E85A5A] mb-1">
                <Flame className="w-4 h-4" />
                <span className="text-xl font-bold tabular-nums">x{bestCombo}</span>
              </div>
              <div className="text-[11px] text-[#786A5F]">
                <Bilingual text={UI.quiz.bestCombo} mode={langMode} />
              </div>
            </div>
          </div>

          {unlockedCard && (
            <div className="mt-6 w-full bg-[#FFF7E8] border border-[#F5D39D] rounded-2xl p-4 flex items-center gap-4 text-left">
              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shrink-0 border border-[#F2E3C9]">
                {unlockedCard.illustrationKey && (
                  <VocabIllustration name={unlockedCard.illustrationKey} className="w-14 h-14" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <Bilingual text={UI.quiz.unlockedCard} mode={langMode} inline />
                </div>
                <div className="text-xl font-zh font-bold text-[#2A211B] mt-0.5">
                  {unlockedCard.chinese.simplified}{' '}
                  <span className="text-xs font-sans font-normal text-[#786A5F]">
                    {unlockedCard.chinese.pinyin}
                  </span>
                </div>
                <PronunciationLines
                  paoPron={unlockedCard.pronunciation.pao}
                  burmesePron={unlockedCard.pronunciation.burmese}
                  mode={langMode}
                  compact
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-8 w-full py-3.5 px-6 rounded-2xl tactile-btn-green font-semibold text-base min-h-[52px]"
          >
            <Bilingual text={UI.quiz.backToPath} mode={langMode} inline />
          </button>
        </motion.div>
      </div>
    );
  }

  if (!currentQ) return null;

  const targetPhrase = PHRASE_MAP[currentQ.targetId];
  const mascotPose = feedback
    ? feedback.isCorrect
      ? 'happy'
      : 'oops'
    : currentQ.type === 'listen_hanzi' || currentQ.type === 'sentence_order'
      ? 'headphones'
      : 'neutral';

  const fixedWord = currentQ.fixedWordId ? PHRASE_MAP[currentQ.fixedWordId] : undefined;
  const chosenFillWord = selectedId ? PHRASE_MAP[selectedId] : undefined;

  return (
    <div className="fixed inset-0 z-50 bg-[#FDFBF7] flex flex-col">
      {/* Top Quiz Bar — Faithful to reference video */}
      <header className="w-full max-w-2xl mx-auto px-4 pt-3 pb-2 flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setShowExitConfirm(true)}
          aria-label="Close lesson"
          className="w-11 h-11 flex items-center justify-center rounded-xl text-[#4A3F37] hover:bg-[#F3ECE2] transition-colors shrink-0"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Warm Amber Progress Bar */}
        <div className="flex-1 h-2.5 bg-[#EFE7DB] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#F59E2D] to-[#E86D4A]"
            initial={false}
            animate={{ width: `${Math.max(8, progressPct)}%` }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        {/* Pronunciation / Pinyin Toggle ("ā") like reference video */}
        <button
          type="button"
          onClick={() => {
            playSfx('tap', soundEffects);
            onTogglePronHints();
          }}
          title="Toggle Pinyin, Pa'O & Burmese pronunciation"
          aria-pressed={showPronHints}
          className={`relative w-12 h-7 rounded-full transition-colors shrink-0 flex items-center px-0.5 ${
            showPronHints ? 'bg-[#F5C7C0]' : 'bg-[#E4DCD1]'
          }`}
        >
          <span
            className={`w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center text-xs font-serif font-bold transition-transform duration-150 ${
              showPronHints ? 'translate-x-5 text-[#2A211B]' : 'translate-x-0 text-[#9B8F84]'
            }`}
          >
            ā
          </span>
        </button>
      </header>

      {/* Dynamic Combo indicator */}
      <div className="h-6 flex items-center justify-center shrink-0">
        <AnimatePresence mode="wait">
          {combo >= 2 && (
            <motion.div
              key={combo}
              initial={{ opacity: 0, y: -6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="text-sm font-display italic font-bold text-[#C97914] tabular-nums"
            >
              Combo x{combo}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Scrollable Quiz Stage */}
      <main className="flex-1 overflow-y-auto px-4 pb-36">
        <div className="w-full max-w-2xl mx-auto flex flex-col">
          {/* Instruction Header with quiet kicker (no pill clutter!) */}
          <div className="mb-4">
            {currentQ.isMistakeRetry ? (
              <div className="text-xs font-semibold text-[#D64545] mb-0.5">
                <Bilingual text={UI.quiz.mistakes} mode={langMode} inline />
              </div>
            ) : currentQ.type === 'new_word_picture' ? (
              <div className="text-xs font-semibold text-[#0F766E] mb-0.5">
                <Bilingual text={UI.quiz.newWord} mode={langMode} inline />
              </div>
            ) : null}

            <h1 className="text-lg sm:text-xl font-bold text-[#2A211B] text-balance">
              {currentQ.type === 'new_word_picture' || currentQ.type === 'listen_picture' ? (
                <Bilingual text={UI.quiz.choosePicture} mode={langMode} inline />
              ) : currentQ.type === 'listen_hanzi' ? (
                <Bilingual text={UI.quiz.chooseHanziHear} mode={langMode} inline />
              ) : currentQ.type === 'fill_blank' ? (
                <Bilingual text={UI.quiz.fillBlank} mode={langMode} inline />
              ) : currentQ.type === 'sentence_order' ? (
                <Bilingual text={UI.quiz.clickWhatYouHear} mode={langMode} inline />
              ) : (
                <Bilingual text={UI.quiz.repeatWhatYouHear} mode={langMode} inline />
              )}
            </h1>
          </div>

          {/* ========================
              TYPE 1: NEW WORD -> CHOOSE PICTURE
             ======================== */}
          {currentQ.type === 'new_word_picture' && targetPhrase && (
            <>
              <div className="flex items-center gap-3 mb-5">
                <PandaMascot pose={mascotPose} className="w-24 h-24 sm:w-28 sm:h-28 shrink-0" />
                <div className="relative bg-white border border-[#E8DFD3] rounded-2xl px-4 py-3 shadow-xs">
                  <div className="text-base sm:text-lg font-bold text-[#2A211B]">
                    <Bilingual
                      text={{ pao: targetPhrase.meaning.pao, my: targetPhrase.meaning.burmese }}
                      mode={langMode}
                      myClassName="text-sm sm:text-base font-medium text-[#5E5248] mt-0.5"
                    />
                  </div>
                  <div className="text-xs text-[#9C8F82] mt-0.5">{targetPhrase.meaning.english}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                {(currentQ.optionIds ?? []).map((id) => {
                  const opt = PHRASE_MAP[id];
                  if (!opt) return null;
                  const isSel = selectedId === id;
                  const isRight = feedback && id === currentQ.correctOptionId;
                  const isWrongSel = feedback && isSel && !feedback.isCorrect;

                  const cardClass = isRight
                    ? 'tactile-card-correct'
                    : isWrongSel
                      ? 'tactile-card-wrong'
                      : isSel
                        ? 'tactile-card-selected'
                        : 'tactile-card';

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectOption(id, true)}
                      className={`${cardClass} rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-between text-center min-h-[178px] sm:min-h-[196px]`}
                    >
                      <div className="flex-1 flex items-center justify-center py-1">
                        {opt.illustrationKey && (
                          <VocabIllustration name={opt.illustrationKey} className="w-20 h-16 sm:w-24 sm:h-20" />
                        )}
                      </div>
                      <div className="w-full pt-2 border-t border-[#F2ECE3] flex flex-col items-center">
                        <span className="font-zh text-lg sm:text-xl font-bold text-[#2A211B] leading-tight">
                          {opt.chinese.simplified}
                        </span>
                        {showPronHints && (
                          <div className="mt-1">
                            <PronunciationLines
                              pinyin={opt.chinese.pinyin}
                              paoPron={opt.pronunciation.pao}
                              burmesePron={opt.pronunciation.burmese}
                              mode={langMode}
                              compact
                              centered
                            />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ========================
              TYPE 2: LISTEN -> CHOOSE PICTURE
             ======================== */}
          {currentQ.type === 'listen_picture' && targetPhrase && (
            <>
              <div className="bg-[#F6F0E6] border border-[#EAE0D2] rounded-2xl p-5 mb-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => speak(targetPhrase.chinese.simplified, 'normal')}
                    aria-label="Play audio"
                    className={`w-14 h-12 rounded-xl border-2 flex items-center justify-center transition-colors ${
                      isSpeaking === 'normal'
                        ? 'bg-[#F59E2D] border-[#D47E10] text-white'
                        : 'bg-white border-[#F59E2D] text-[#E68A15] hover:bg-[#FFF7E8]'
                    }`}
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speak(targetPhrase.chinese.simplified, 'slow')}
                    aria-label="Play slow audio"
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${
                      isSpeaking === 'slow'
                        ? 'bg-[#2A211B] border-[#2A211B] text-white'
                        : 'bg-white border-[#DFD5C7] text-[#5C5047] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <Turtle className="w-5 h-5" />
                  </button>
                </div>
                {showPronHints && (
                  <div className="text-right">
                    <PronunciationLines
                      pinyin={targetPhrase.chinese.pinyin}
                      paoPron={targetPhrase.pronunciation.pao}
                      burmesePron={targetPhrase.pronunciation.burmese}
                      mode={langMode}
                      compact
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                {(currentQ.optionIds ?? []).map((id) => {
                  const opt = PHRASE_MAP[id];
                  if (!opt) return null;
                  const isSel = selectedId === id;
                  const isRight = feedback && id === currentQ.correctOptionId;
                  const isWrongSel = feedback && isSel && !feedback.isCorrect;

                  const cardClass = isRight
                    ? 'tactile-card-correct'
                    : isWrongSel
                      ? 'tactile-card-wrong'
                      : isSel
                        ? 'tactile-card-selected'
                        : 'tactile-card';

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectOption(id, false)}
                      className={`${cardClass} rounded-2xl p-4 flex flex-col items-center justify-between text-center min-h-[164px]`}
                    >
                      <div className="flex-1 flex items-center justify-center">
                        {opt.illustrationKey && (
                          <VocabIllustration name={opt.illustrationKey} className="w-22 h-18 sm:w-24 sm:h-20" />
                        )}
                      </div>
                      <div className="pt-2 w-full border-t border-[#F2ECE3]">
                        <Bilingual
                          text={{ pao: opt.meaning.pao, my: opt.meaning.burmese }}
                          mode={langMode}
                          paoClassName="text-sm font-bold text-[#2A211B]"
                          myClassName="text-xs text-[#6E6055]"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ========================
              TYPE 3: LISTEN -> CHOOSE CHINESE CHARACTER
             ======================== */}
          {currentQ.type === 'listen_hanzi' && targetPhrase && (
            <>
              <div className="flex items-center gap-4 mb-8 mt-1">
                <PandaMascot pose={mascotPose} className="w-26 h-26 sm:w-28 sm:h-28 shrink-0" />
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => speak(targetPhrase.chinese.simplified, 'normal')}
                    aria-label="Play audio"
                    className={`w-16 h-12 rounded-xl border-2 flex items-center justify-center transition-colors ${
                      isSpeaking === 'normal'
                        ? 'bg-[#F59E2D] border-[#D47E10] text-white'
                        : 'bg-white border-[#F59E2D] text-[#E68A15] hover:bg-[#FFF7E8]'
                    }`}
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speak(targetPhrase.chinese.simplified, 'slow')}
                    aria-label="Play slow audio"
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${
                      isSpeaking === 'slow'
                        ? 'bg-[#2A211B] border-[#2A211B] text-white'
                        : 'bg-white border-[#DFD5C7] text-[#5C5047] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <Turtle className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                {(currentQ.optionIds ?? []).map((id) => {
                  const opt = PHRASE_MAP[id];
                  if (!opt) return null;
                  const isSel = selectedId === id;
                  const isRight = feedback && id === currentQ.correctOptionId;
                  const isWrongSel = feedback && isSel && !feedback.isCorrect;

                  const cardClass = isRight
                    ? 'tactile-card-correct'
                    : isWrongSel
                      ? 'tactile-card-wrong'
                      : isSel
                        ? 'tactile-card-selected'
                        : 'tactile-card';

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectOption(id, false)}
                      className={`${cardClass} rounded-2xl px-4 py-5 flex flex-col items-center justify-center text-center min-h-[112px]`}
                    >
                      <span className="font-zh text-2xl font-bold text-[#2A211B]">
                        {opt.chinese.simplified}
                      </span>
                      {showPronHints && (
                        <div className="mt-1.5">
                          <PronunciationLines
                            pinyin={opt.chinese.pinyin}
                            paoPron={opt.pronunciation.pao}
                            burmesePron={opt.pronunciation.burmese}
                            mode={langMode}
                            compact
                            centered
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ========================
              TYPE 4: FILL IN THE BLANK
             ======================== */}
          {currentQ.type === 'fill_blank' && fixedWord && (
            <>
              <div className="bg-[#F6F0E6] border border-[#EAE0D2] rounded-2xl p-6 mb-5 flex items-center justify-center gap-6 sm:gap-10">
                <div className="flex flex-col items-center">
                  {currentQ.leftIllustration && (
                    <VocabIllustration name={currentQ.leftIllustration} className="w-24 h-20 sm:w-28 sm:h-24" />
                  )}
                </div>
                <span className="text-2xl font-bold text-[#C89448]">+</span>
                <div className="flex flex-col items-center">
                  {currentQ.rightIllustration && (
                    <VocabIllustration name={currentQ.rightIllustration} className="w-24 h-20 sm:w-28 sm:h-24" />
                  )}
                </div>
              </div>

              {/* Sentence with blank */}
              <div className="flex flex-wrap items-end gap-3 mb-7 px-2">
                <div className="min-w-[84px] border-b-2 border-[#B8AA9B] pb-1 text-center">
                  {chosenFillWord ? (
                    <div className="flex flex-col items-center">
                      {showPronHints && (
                        <span className="text-[11px] text-[#B45309] font-medium">
                          {chosenFillWord.chinese.pinyin}
                        </span>
                      )}
                      <span className="font-zh text-2xl font-bold text-[#D47E10]">
                        {chosenFillWord.chinese.simplified}
                      </span>
                    </div>
                  ) : (
                    <span className="text-2xl text-transparent select-none">空位</span>
                  )}
                </div>
                <div className="flex flex-col items-center pb-1">
                  {showPronHints && (
                    <span className="text-[11px] text-[#8C7E71]">{currentQ.connectorPinyin}</span>
                  )}
                  <span className="font-zh text-2xl font-bold text-[#2A211B]">
                    {currentQ.connectorChinese}
                  </span>
                </div>
                <div className="flex flex-col items-center pb-1">
                  {showPronHints && (
                    <span className="text-[11px] text-[#8C7E71]">{fixedWord.chinese.pinyin}</span>
                  )}
                  <span className="font-zh text-2xl font-bold text-[#2A211B]">
                    {fixedWord.chinese.simplified}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {(currentQ.optionIds ?? []).map((id) => {
                  const opt = PHRASE_MAP[id];
                  if (!opt) return null;
                  const isSel = selectedId === id;
                  const isRight = feedback && id === currentQ.correctOptionId;
                  const isWrongSel = feedback && isSel && !feedback.isCorrect;

                  const cardClass = isRight
                    ? 'tactile-card-correct'
                    : isWrongSel
                      ? 'tactile-card-wrong'
                      : isSel
                        ? 'tactile-card-selected'
                        : 'tactile-card';

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectOption(id, true)}
                      className={`${cardClass} rounded-2xl px-4 py-4 flex flex-col items-center justify-center text-center min-h-[104px]`}
                    >
                      <span className="font-zh text-xl font-bold text-[#2A211B]">
                        {opt.chinese.simplified}
                      </span>
                      {showPronHints && (
                        <div className="mt-1">
                          <PronunciationLines
                            pinyin={opt.chinese.pinyin}
                            paoPron={opt.pronunciation.pao}
                            burmesePron={opt.pronunciation.burmese}
                            mode={langMode}
                            compact
                            centered
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ========================
              TYPE 5: CLICK WHAT YOU HEAR (SENTENCE ORDER)
             ======================== */}
          {currentQ.type === 'sentence_order' && (
            <>
              <div className="flex items-center gap-4 mb-6">
                <PandaMascot pose={mascotPose} className="w-24 h-24 sm:w-28 sm:h-28 shrink-0" />
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => speak(currentQ.chineseSentence || '', 'normal')}
                      aria-label="Play sentence"
                      className={`w-16 h-12 rounded-xl border-2 flex items-center justify-center transition-colors ${
                        isSpeaking === 'normal'
                          ? 'bg-[#F59E2D] border-[#D47E10] text-white'
                          : 'bg-white border-[#F59E2D] text-[#E68A15] hover:bg-[#FFF7E8]'
                      }`}
                    >
                      <Volume2 className="w-6 h-6" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speak(currentQ.chineseSentence || '', 'slow')}
                      aria-label="Play slow sentence"
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${
                        isSpeaking === 'slow'
                          ? 'bg-[#2A211B] border-[#2A211B] text-white'
                          : 'bg-white border-[#DFD5C7] text-[#5C5047] hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <Turtle className="w-5 h-5" />
                    </button>
                  </div>
                  {currentQ.meaningSentence && (
                    <div className="text-xs text-[#786A5F]">
                      <Bilingual text={currentQ.meaningSentence} mode={langMode} inline />
                    </div>
                  )}
                </div>
              </div>

              {/* Answer Construction Line */}
              <div className="min-h-[82px] border-b-2 border-[#E3D8C8] pb-3 mb-7 flex flex-wrap items-center gap-2.5">
                {orderedIds.map((key) => {
                  const id = key.split('::')[0];
                  const p = PHRASE_MAP[id];
                  if (!p) return null;
                  const stateCls = feedback
                    ? feedback.isCorrect
                      ? 'tactile-card-correct'
                      : 'tactile-card-wrong'
                    : 'tactile-card-selected';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleRemoveWordChip(key)}
                      className={`${stateCls} rounded-xl px-3.5 py-2 flex flex-col items-center`}
                    >
                      <span className="font-zh text-lg font-bold text-[#2A211B]">
                        {p.chinese.simplified}
                      </span>
                      {showPronHints && (
                        <span className="text-[10px] text-[#786A5F]">{p.chinese.pinyin}</span>
                      )}
                    </button>
                  );
                })}
                {orderedIds.length > 0 && !feedback && (
                  <button
                    type="button"
                    onClick={() => setOrderedIds([])}
                    aria-label="Clear selection"
                    className="ml-auto p-2 text-[#8C7E71] hover:text-[#2A211B]"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Word Bank Chips */}
              <div className="flex flex-wrap gap-2.5 sm:gap-3">
                {(currentQ.wordBankIds ?? []).map((id, idx) => {
                  const p = PHRASE_MAP[id];
                  if (!p) return null;
                  const key = `${id}::${idx}`;
                  const isUsed = orderedIds.includes(key);

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isUsed || Boolean(feedback)}
                      onClick={() => handleAddWordChip(id, idx)}
                      className={`rounded-xl px-4 py-2.5 flex flex-col items-center min-w-[68px] transition-all ${
                        isUsed
                          ? 'bg-[#E9E2D7] border border-[#DFD6C9] text-transparent select-none'
                          : 'tactile-card text-[#2A211B]'
                      }`}
                    >
                      <span className="font-zh text-lg font-bold">{p.chinese.simplified}</span>
                      {showPronHints && !isUsed && (
                        <span className="text-[10px] font-myanmar text-[#0F766E] mt-0.5">
                          {langMode === 'burmese' ? p.pronunciation.burmese : p.pronunciation.pao}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ========================
              TYPE 6: REPEAT WHAT YOU HEAR (SPEAKING)
             ======================== */}
          {currentQ.type === 'repeat_speak' && (
            <div className="flex flex-col items-center">
              <div className="w-full bg-[#F6F0E6] border border-[#E8DFD3] rounded-2xl p-5 sm:p-6 mb-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    {showPronHints && (
                      <div className="text-sm text-[#786A5F] font-medium mb-1">
                        {currentQ.pinyinSentence}
                      </div>
                    )}
                    <div className="font-zh text-3xl sm:text-4xl font-bold text-[#2A211B] tracking-wide mb-3">
                      {currentQ.chineseSentence}
                    </div>
                    <div className="space-y-1 pt-2 border-t border-[#E6DAC9]">
                      <PronunciationLines
                        paoPron={currentQ.paoPronSentence || ''}
                        burmesePron={currentQ.burmesePronSentence || ''}
                        mode={langMode}
                      />
                    </div>
                    {currentQ.meaningSentence && (
                      <div className="mt-3 text-sm text-[#5C5047] font-medium">
                        <Bilingual text={currentQ.meaningSentence} mode={langMode} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => speak(currentQ.chineseSentence || '', 'normal')}
                      aria-label="Play normal audio"
                      className={`w-12 h-11 rounded-xl border-2 flex items-center justify-center transition-colors ${
                        isSpeaking === 'normal'
                          ? 'bg-[#F59E2D] border-[#D47E10] text-white'
                          : 'bg-white border-[#F59E2D] text-[#E68A15]'
                      }`}
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speak(currentQ.chineseSentence || '', 'slow')}
                      aria-label="Play slow audio"
                      className={`w-12 h-11 rounded-xl border flex items-center justify-center transition-colors ${
                        isSpeaking === 'slow'
                          ? 'bg-[#2A211B] border-[#2A211B] text-white'
                          : 'bg-white border-[#DFD5C7] text-[#5C5047]'
                      }`}
                    >
                      <Turtle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <PandaMascot pose={isRecording ? 'headphones' : mascotPose} className="w-32 h-32 my-2" />

              {speechError && (
                <p className="text-xs font-myanmar text-[#C43D3D] text-center max-w-sm mt-2">
                  {speechError}
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Sticky Action Area (when no feedback drawer) */}
      {!feedback && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#FDFBF7]/95 backdrop-blur-sm border-t border-[#EFE7DB] px-4 py-4 pb-safe">
          <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-2.5">
            {currentQ.type === 'repeat_speak' ? (
              <>
                <button
                  type="button"
                  disabled={isTranscribing}
                  onClick={toggleRecording}
                  className={`w-full py-3.5 px-6 rounded-2xl font-semibold text-base min-h-[54px] flex items-center justify-center gap-2.5 ${
                    isRecording
                      ? 'bg-[#E85A5A] text-white border-b-4 border-[#C43D3D]'
                      : isTranscribing
                        ? 'tactile-btn-disabled'
                        : 'tactile-btn-amber'
                  }`}
                >
                  {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                  <Bilingual
                    text={
                      isTranscribing
                        ? UI.quiz.checkingSpeech
                        : isRecording
                          ? UI.quiz.recording
                          : UI.quiz.clickFollowAlong
                    }
                    mode={langMode}
                    inline
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!currentQ.isMistakeRetry) setFirstPassCorrect((n) => n + 1);
                    handleAdvance();
                  }}
                  aria-label="Next question"
                  className="px-6 h-11 rounded-xl border border-[#DFD5C7] bg-white text-[#4A3F37] hover:bg-[#F7F2EA] flex items-center justify-center gap-2 text-xs font-medium"
                >
                  <Bilingual text={UI.quiz.skipSpeaking} mode={langMode} inline />
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!canCheck}
                onClick={handleCheck}
                className={`w-full py-3.5 px-6 rounded-2xl font-semibold text-base min-h-[54px] ${
                  canCheck ? 'tactile-btn-amber' : 'tactile-btn-disabled'
                }`}
              >
                <Bilingual text={UI.quiz.check} mode={langMode} inline />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Feedback Drawer (Exact visual design from video!) */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl px-4 pt-5 pb-6 pb-safe shadow-2xl border-t ${
              feedback.isCorrect
                ? 'bg-[#EAF8F0] border-[#BCE8CE]'
                : 'bg-[#FDEEEE] border-[#F8C9C9]'
            }`}
          >
            <div className="w-full max-w-2xl mx-auto">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-[#2FA360] shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#E04F4F] shrink-0" />
                  )}
                  <span
                    className={`text-lg font-bold ${
                      feedback.isCorrect ? 'text-[#217845]' : 'text-[#C43D3D]'
                    }`}
                  >
                    <Bilingual
                      text={feedback.isCorrect ? UI.quiz.correct : UI.quiz.incorrect}
                      mode={langMode}
                      inline
                    />
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => speak(feedback.answerChinese, 'normal')}
                  aria-label="Replay correct pronunciation"
                  className="w-10 h-10 rounded-xl bg-white/80 hover:bg-white flex items-center justify-center text-[#4A3F37]"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              {feedback.isCorrect ? (
                <div className="mb-4 text-sm text-[#245C3B] flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-zh font-bold text-base">{feedback.answerChinese}</span>
                  <span className="text-xs opacity-80">{feedback.answerPinyin}</span>
                  {(langMode === 'both' || langMode === 'pao') && (
                    <span className="font-myanmar text-xs">ပအိုဝ်ႏ: {feedback.answerPaoPron}</span>
                  )}
                  {(langMode === 'both' || langMode === 'burmese') && (
                    <span className="font-myanmar text-xs">မြန်မာ: {feedback.answerMyPron}</span>
                  )}
                  {typeof feedback.spokenScore === 'number' && (
                    <span className="text-xs font-semibold tabular-nums">
                      ({feedback.spokenScore}%)
                    </span>
                  )}
                </div>
              ) : (
                <div className="bg-[#FADADA]/70 rounded-2xl p-4 mb-4 flex flex-col items-center text-center">
                  <div className="text-xs font-semibold text-[#9C3333] mb-2">
                    <Bilingual text={UI.quiz.correctAnswer} mode={langMode} inline />
                  </div>
                  {feedback.answerPhrase?.illustrationKey && (
                    <VocabIllustration
                      name={feedback.answerPhrase.illustrationKey}
                      className="w-20 h-16 mb-1"
                    />
                  )}
                  <div className="font-zh text-2xl font-bold text-[#2A211B]">
                    {feedback.answerChinese}
                  </div>
                  <div className="mt-1">
                    <PronunciationLines
                      pinyin={feedback.answerPinyin}
                      paoPron={feedback.answerPaoPron}
                      burmesePron={feedback.answerMyPron}
                      mode={langMode}
                      centered
                    />
                  </div>
                  <div className="text-xs text-[#6E4848] mt-1">
                    <Bilingual
                      text={{ pao: feedback.answerMeaningPao, my: feedback.answerMeaningMy }}
                      mode={langMode}
                      inline
                    />
                  </div>
                  {feedback.spokenHeard && (
                    <div className="text-xs text-[#8C3E3E] mt-1.5">
                      Heard: <span className="font-zh font-semibold">{feedback.spokenHeard}</span>
                    </div>
                  )}
                </div>
              )}

              {feedback.isCorrect ? (
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="w-full py-3.5 px-6 rounded-2xl tactile-btn-green font-semibold text-base min-h-[52px]"
                >
                  <Bilingual text={UI.quiz.continue} mode={langMode} inline />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="w-full py-3.5 px-6 rounded-2xl bg-white border-2 border-[#2A211B] text-[#2A211B] font-semibold text-base min-h-[52px] hover:bg-[#FAF6F0] active:translate-y-0.5 transition-transform"
                >
                  <Bilingual text={UI.quiz.iKnow} mode={langMode} inline />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exit Confirmation Overlay */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-xl border border-[#E8DFD3]">
              <PandaMascot pose="oops" className="w-24 h-24 mx-auto mb-2" />
              <h3 className="text-lg font-bold text-[#2A211B] mb-5">
                <Bilingual text={UI.quiz.exitTitle} mode={langMode} />
              </h3>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="w-full py-3 rounded-xl tactile-btn-amber font-semibold text-sm min-h-[46px]"
                >
                  <Bilingual text={UI.quiz.stay} mode={langMode} inline />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopCurrentSpeech();
                    onClose();
                  }}
                  className="w-full py-3 rounded-xl bg-[#F6F1EA] text-[#6E6055] font-semibold text-sm min-h-[46px] hover:bg-[#EDE5D9]"
                >
                  <Bilingual text={UI.quiz.exitConfirm} mode={langMode} inline />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
