export type LangDisplayMode = 'both' | 'pao' | 'burmese';

export type NavTab = 'learn' | 'talk' | 'explore' | 'profile';

export type AudioEngine = 'gemini' | 'browser';

export type ThemeMode = 'light' | 'dark';

export interface BilingualText {
  pao: string; // Pa'O text (ပအိုဝ်ႏစာ)
  my: string;  // Burmese text (မြန်မာစာ)
  en?: string; // Optional concise English reference
}

export interface SyllableBreakdown {
  hanzi: string;
  pinyin: string;
  tone: 1 | 2 | 3 | 4 | 5;
  paoPron: string;     // Pa'O phonetic reading (ပအိုဝ်ႏအငဝ်းထန်ႏ)
  burmesePron: string; // Burmese phonetic reading (မြန်မာအသံထွက်)
}

/**
 * Core canonical entry schema storing Chinese, Pinyin,
 * Pa'O pronunciation, Burmese pronunciation, Pa'O text, and Burmese text.
 */
export interface PhraseEntry {
  id: string;
  category: string;
  hskLevel: 1 | 2 | 3;
  chinese: {
    simplified: string;
    traditional?: string;
    pinyin: string;
    pinyinNumbered?: string;
  };
  pronunciation: {
    pao: string;     // ပအိုဝ်ႏအငဝ်းထန်ႏ (how to say the Chinese in Pa'O script)
    burmese: string; // မြန်မာအသံထွက် (how to say the Chinese in Burmese script)
  };
  meaning: {
    pao: string;     // ပအိုဝ်ႏစာ (meaning in Pa'O)
    burmese: string; // မြန်မာစာ (meaning in Burmese)
    english: string; // English gloss
  };
  syllables: SyllableBreakdown[];
  illustrationKey?: IllustrationKey;
  usageNote?: BilingualText;
  isCustom?: boolean;
}

export type IllustrationKey =
  | 'rice'
  | 'noodles'
  | 'dumpling'
  | 'soup'
  | 'tea'
  | 'water'
  | 'and'
  | 'hello'
  | 'thanks'
  | 'goodbye'
  | 'sorry'
  | 'okay'
  | 'welcome'
  | 'cat'
  | 'dog'
  | 'bird'
  | 'fish'
  | 'dad'
  | 'mom'
  | 'me'
  | 'you'
  | 'is'
  | 'myanmar'
  | 'china'
  | 'friend'
  | 'delicious'
  | 'work'
  | 'boss'
  | 'colleague'
  | 'company'
  | 'factory'
  | 'meeting'
  | 'salary'
  | 'clock'
  | 'leave'
  | 'rest'
  | 'sick'
  | 'calendar'
  | 'help'
  | 'done'
  | 'understand'
  | 'busy'
  | 'safety'
  | 'caution'
  | 'problem'
  | 'inspect'
  | 'shop'
  | 'phone'
  | 'speed'
  | 'car'
  | 'direction'
  | 'map'
  | 'hotel'
  | 'ticket'
  | 'hospital'
  | 'medicine'
  | 'pain'
  | 'police'
  | 'passport'
  | 'menu'
  | 'spicy'
  | 'bill'
  | 'home'
  | 'wifi'
  | 'bank'
  | 'package'
  | 'weather'
  | 'happy'
  | 'tired';

export type ExerciseType =
  | 'new_word_picture'   // Mascot speech bubble (meaning) -> pick illustrated card (Hanzi + pron)
  | 'listen_picture'     // Orange speaker -> pick illustrated card (meaning label)
  | 'listen_hanzi'       // Headphones mascot + speaker -> pick Hanzi text tile
  | 'fill_blank'         // Dual illustration + "___ 和 米饭" -> pick missing word
  | 'sentence_order'     // Headphones mascot + speaker -> tap word bank chips in order
  | 'repeat_speak';      // Sentence card + normal/slow turtle audio + mic repeat

export interface QuizQuestion {
  id: string;
  type: ExerciseType;
  targetId: string; // PhraseEntry id (or sentence id)
  promptText?: BilingualText;
  chineseSentence?: string;
  pinyinSentence?: string;
  paoPronSentence?: string;
  burmesePronSentence?: string;
  meaningSentence?: BilingualText;
  optionIds?: string[]; // PhraseEntry ids for choice questions
  correctOptionId?: string;
  // For fill_blank:
  leftIllustration?: IllustrationKey;
  rightIllustration?: IllustrationKey;
  blankPosition?: 'before' | 'after';
  connectorChinese?: string;
  connectorPinyin?: string;
  connectorPaoPron?: string;
  connectorMyPron?: string;
  fixedWordId?: string;
  // For sentence_order:
  wordBankIds?: string[];
  correctOrderIds?: string[];
  isMistakeRetry?: boolean;
}

export type LessonIconType = 'book' | 'star' | 'blocks' | 'music' | 'chat';

export interface LessonNode {
  id: string;
  unitId: string;
  index: number;
  title: BilingualText;
  subtitle: BilingualText;
  icon: LessonIconType;
  xpReward: number;
  isPrimer?: boolean; // Lesson 0 key points preview
  vocabIds: string[];
  questions: QuizQuestion[];
}

export interface UnitData {
  id: string;
  levelLabel: string;
  unitNumber: number;
  title: BilingualText;
  description: BilingualText;
  accentFrom: string;
  accentTo: string;
  vocabIds: string[];
  lessons: LessonNode[];
}

export interface TutorPersona {
  id: string;
  name: string;
  role: BilingualText;
  greetingChinese: string;
  greetingPinyin: string;
  greetingPaoPron: string;
  greetingMyPron: string;
  greetingPao: string;
  greetingMy: string;
  voice: 'Kore' | 'Puck';
  accentColor: string;
  mascotVariant: 'cici' | 'ming' | 'mei';
}

export interface TalkScenario {
  id: string;
  topicNumber: number;
  topicTitle: BilingualText;
  level: 'beginner' | 'intermediate';
  title: BilingualText;
  description: BilingualText;
  bgTint: string;
  avatarKey: IllustrationKey;
  openingPrompt: string;
  starterChinese: string;
  starterPinyin: string;
  starterPaoPron: string;
  starterMyPron: string;
  starterPao: string;
  starterMy: string;
  suggestedReplies: Array<{
    chinese: string;
    pinyin: string;
    paoPronunciation: string;
    burmesePronunciation: string;
    paoText: string;
    burmeseText: string;
  }>;
}

export interface ChatTurn {
  id: string;
  role: 'tutor' | 'user';
  rawText?: string;
  chinese?: string;
  pinyin?: string;
  paoPronunciation?: string;
  burmesePronunciation?: string;
  paoText?: string;
  burmeseText?: string;
  tipPao?: string;
  tipBurmese?: string;
  suggestedReplies?: TalkScenario['suggestedReplies'];
}

export interface PinyinSound {
  symbol: string;
  group: 'tone' | 'initial' | 'final';
  exampleHanzi: string;
  examplePinyin: string;
  paoPron: string;
  burmesePron: string;
  note: BilingualText;
}

export interface UserProgress {
  displayName: string;
  joinedDate: string;
  totalXp: number;
  streakDays: number;
  lastStudyDate: string | null;
  studyDates: string[];
  studyMinutes: number;
  completedLessonIds: string[];
  learnedVocabIds: string[];
  unlockedCardIds: string[];
  langMode: LangDisplayMode;
  audioEngine: AudioEngine;
  soundEffects: boolean;
  showPronunciationHints: boolean;
  customPhrases: PhraseEntry[];
}
