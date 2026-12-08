import type { PhraseEntry, ThemeMode, UserProgress } from '../types';

const STORAGE_KEY = 'khai_pao_chinese_progress_v1';
const THEME_STORAGE_KEY = 'khai_pao_theme';

export function loadTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
  document.documentElement.classList.toggle('dark', theme === 'dark');
  const meta = document.getElementById('theme-color-meta');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#161210' : '#FDFBF7');
  }
}

export function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProgress(): UserProgress {
  const today = todayKey();
  return {
    displayName: 'Htun Htun',
    joinedDate: today,
    totalXp: 0,
    streakDays: 1,
    lastStudyDate: today,
    studyDates: [today],
    studyMinutes: 0,
    completedLessonIds: [],
    learnedVocabIds: [],
    unlockedCardIds: ['hello'],
    langMode: 'both',
    audioEngine: 'gemini',
    soundEffects: true,
    showPronunciationHints: true,
    customPhrases: [],
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...createDefaultProgress(),
      ...parsed,
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      learnedVocabIds: Array.isArray(parsed.learnedVocabIds) ? parsed.learnedVocabIds : [],
      unlockedCardIds: Array.isArray(parsed.unlockedCardIds) ? parsed.unlockedCardIds : ['hello'],
      studyDates: Array.isArray(parsed.studyDates) ? parsed.studyDates : [todayKey()],
      customPhrases: Array.isArray(parsed.customPhrases) ? (parsed.customPhrases as PhraseEntry[]) : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function daysSinceJoined(joinedDate: string): number {
  const start = new Date(`${joinedDate}T00:00:00`).getTime();
  const now = new Date(`${todayKey()}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(now)) return 1;
  return Math.max(1, Math.floor((now - start) / 86_400_000) + 1);
}

export function computeLevel(xp: number): {
  level: number;
  titlePao: string;
  titleMy: string;
  currentIntoLevel: number;
  neededForNext: number;
} {
  if (xp < 50) return { level: 1, titlePao: 'စသွဉ်ထူႏသား', titleMy: 'စတင်လေ့လာသူ', currentIntoLevel: xp, neededForNext: 50 };
  if (xp < 150) return { level: 2, titlePao: 'အခြေခံ HSK 1', titleMy: 'အခြေခံ HSK 1', currentIntoLevel: xp - 50, neededForNext: 100 };
  if (xp < 300) return { level: 3, titlePao: 'ဒေါ့ꩻရီနွောင်ꩻသား', titleMy: 'စကားပြောတတ်သူ', currentIntoLevel: xp - 150, neededForNext: 150 };
  return { level: 4, titlePao: 'ခယ်ႏငဝ်းကျွမ်းကျင်', titleMy: 'ကျွမ်းကျင်လေ့လာသူ', currentIntoLevel: (xp - 300) % 200, neededForNext: 200 };
}
