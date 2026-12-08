import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase,
  UtensilsCrossed,
  ShoppingBag,
  HeartPulse,
  LayoutGrid,
  Mail,
  Info,
  X,
  Copy,
  Check,
  ExternalLink,
  Heart,
  ChevronRight,
  Sun,
  Moon,
  Share2,
  Download,
} from 'lucide-react';
import type { LangDisplayMode, ThemeMode } from '../types';
import { DAILY_PHRASES } from '../data/curriculum';
import { PandaMascot } from './PandaMascot';

export type MenuTopicKey = 'work_all' | 'food_all' | 'shop_all' | 'health_emergency' | 'all';

export const CREATOR_INFO = {
  namePao: 'ခွန်အေးထွန်း',
  nameMy: 'ခွန်အေးထွန်း',
  email: 'htunofficial9@gmail.com',
  facebookUrl: 'https://www.facebook.com/share/1F6WQShpdN/',
  aboutPao:
    'ပအိုဝ်ႏပေႏဖုံႏဖေႏနေးကဒါႏခယ်ႏငဝ်းငွါနဝ်ꩻ ခွေသွဥ်း(ခွန်အေးထွန်း) ဖန်ဆင်ꩻလွေꩻဖေႏတွမ်ႏဆော့ဝဲတသာသနယ်သြ။ နမ်းချမ်ꩻသာႏသꩻချမ်ꩻသာႏသွော့ဝင်ꩻပငါပရာꩻ ကားကအဝ်ႏကေꩻဇူꩻတင်ႏငါႏသြ။',
  aboutMy:
    'ပအိုဝ်းလူငယ်များ တရုတ်စကား တတ်မြောက်စေရန်အတွက် ကျွန်တော် (ခွန်အေးထွန်း) မှ ဆော့ဝဲအသစ်တစ်ခု ဖန်တီးပေးလိုက်ခြင်း ဖြစ်ပါသည်။ အားလုံး ကိုယ်၏ကျန်းမာခြင်း၊ စိတ်၏ချမ်းသာခြင်းနှင့် ပြည့်စုံကြပါစေ။ အားလုံးကို အထူးကျေးဇူးတင်ပါသည်။',
};

export function matchesMenuTopic(category: string, topic: string): boolean {
  if (topic === 'all') return true;
  if (topic === 'work_all') {
    return (
      category === 'work_interview' ||
      category === 'work_daily' ||
      category === 'work_salary' ||
      category === 'work_safety' ||
      category === 'work_extra'
    );
  }
  if (topic === 'food_all') {
    return category === 'food_dining' || category === 'daily_food';
  }
  if (topic === 'shop_all') {
    return category === 'daily_shopping' || category === 'banking_phone';
  }
  if (topic === 'daily_greeting') {
    return (
      category === 'greeting' ||
      category === 'daily_greeting' ||
      category === 'daily_food' ||
      category === 'daily_intro'
    );
  }
  return category === topic;
}

export const MENU_CATEGORY_ITEMS: Array<{
  id: MenuTopicKey;
  labelMy: string;
  labelPao: string;
  unitId?: string;
  accent: string;
  icon: typeof Briefcase;
}> = [
  {
    id: 'work_all',
    labelMy: 'အလုပ်',
    labelPao: 'ထာꩻမာꩻ',
    unitId: 'unit-5',
    accent: '#F59E2D',
    icon: Briefcase,
  },
  {
    id: 'food_all',
    labelMy: 'စားသောက်',
    labelPao: 'အံႏအွꩻ',
    unitId: 'unit-11',
    accent: '#E07A3F',
    icon: UtensilsCrossed,
  },
  {
    id: 'shop_all',
    labelMy: 'ရောင်းဝယ်',
    labelPao: 'ဖြေꩻစာ',
    unitId: 'unit-8',
    accent: '#2FA67E',
    icon: ShoppingBag,
  },
  {
    id: 'health_emergency',
    labelMy: 'ဆေးရုံဆေးခန်း',
    labelPao: 'တသီႏယုံႏ',
    unitId: 'unit-10',
    accent: '#E05259',
    icon: HeartPulse,
  },
  {
    id: 'all',
    labelMy: 'အရာအားလုံး',
    labelPao: 'ကားကအဝ်ႏ',
    accent: '#4BA6E8',
    icon: LayoutGrid,
  },
];

export function countForMenuTopic(topic: MenuTopicKey, customCount = 0): number {
  const base = DAILY_PHRASES.filter((p) => matchesMenuTopic(p.category, topic)).length;
  return topic === 'all' ? base + customCount : base;
}

interface AppMenuDrawerProps {
  open: boolean;
  langMode: LangDisplayMode;
  theme: ThemeMode;
  customPhraseCount: number;
  activeTopic?: string;
  onClose: () => void;
  onSelectTopic: (topic: MenuTopicKey) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onOpenShare: () => void;
  onOpenDownload: () => void;
  onOpenContact: () => void;
  onOpenAbout: () => void;
}

export function AppMenuDrawer({
  open,
  langMode,
  theme,
  customPhraseCount,
  activeTopic,
  onClose,
  onSelectTopic,
  onChangeTheme,
  onOpenShare,
  onOpenDownload,
  onOpenContact,
  onOpenAbout,
}: AppMenuDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-start lg:hidden"
        >
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="မီနူး"
            className="w-[82vw] max-w-[320px] h-full bg-[#231B16] chrome-rail text-[#F5EFE7] flex flex-col justify-between shadow-2xl overflow-y-auto"
          >
            <div>
              {/* Drawer Header */}
              <div className="px-4 pt-5 pb-4 border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PandaMascot pose="portrait" className="w-10 h-10 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-myanmar font-bold text-sm text-white truncate">
                      ခယ်ႏ · တရုတ်စကား
                    </div>
                    <div className="font-myanmar text-[11px] text-[#B9ACA0]">
                      မီနူး (Menu)
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-[#CFC3B5] hover:bg-white/10 hover:text-white shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Conversation Categories */}
              <div className="px-3 pt-4 pb-2">
                <div className="px-2.5 mb-2 text-[11px] font-myanmar font-semibold text-[#9E9185] tracking-wide">
                  {langMode === 'pao' ? 'ငဝ်းဒေါ့ꩻရီမီနူး' : 'မီနူး · စကားပြောကဏ္ဍများ'}
                </div>
                <div className="space-y-1">
                  {MENU_CATEGORY_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const count = countForMenuTopic(item.id, customPhraseCount);
                    const active = activeTopic === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectTopic(item.id);
                          onClose();
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left transition-colors min-h-[48px] ${
                          active
                            ? 'bg-white/14 text-white font-semibold'
                            : 'text-[#EAE2D8] hover:bg-white/8'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${item.accent}24`, color: item.accent }}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-myanmar text-sm leading-tight truncate">
                              {langMode === 'pao' ? item.labelPao : item.labelMy}
                            </span>
                            {langMode === 'both' && (
                              <span className="block font-myanmar text-[11px] text-[#A89B8F] leading-tight mt-0.5 truncate">
                                {item.labelPao}
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="flex items-center gap-1 text-xs text-[#A89B8F] tabular-nums shrink-0">
                          {count}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme Toggle (Light / Dark Mode) */}
              <div className="px-3 pt-3 pb-2 mt-2 border-t border-white/10">
                <div className="px-2.5 mb-2 text-[11px] font-myanmar font-semibold text-[#9E9185] tracking-wide">
                  {langMode === 'pao' ? 'အရောင်ႏမုဒ် (Theme)' : 'အရောင်မုဒ် (Light / Dark)'}
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/8" role="group" aria-label="Theme mode">
                  <button
                    type="button"
                    onClick={() => onChangeTheme('light')}
                    aria-pressed={theme === 'light'}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-myanmar font-semibold transition-colors min-h-[40px] ${
                      theme === 'light'
                        ? 'bg-[#F59E2D] text-[#231B16] shadow-xs'
                        : 'text-[#CFC3B5] hover:text-white hover:bg-white/6'
                    }`}
                  >
                    <Sun className="w-4 h-4 shrink-0" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTheme('dark')}
                    aria-pressed={theme === 'dark'}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-myanmar font-semibold transition-colors min-h-[40px] ${
                      theme === 'dark'
                        ? 'bg-[#F59E2D] text-[#231B16] shadow-xs'
                        : 'text-[#CFC3B5] hover:text-white hover:bg-white/6'
                    }`}
                  >
                    <Moon className="w-4 h-4 shrink-0" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              {/* Share & Download */}
              <div className="px-3 pt-2 pb-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenShare();
                    }}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 text-[#EAE2D8] text-xs font-myanmar font-semibold transition-colors min-h-[44px]"
                  >
                    <Share2 className="w-4 h-4 text-[#4CC37A] shrink-0" />
                    <span>{langMode === 'pao' ? 'Share' : 'မျှဝေရန်'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDownload();
                    }}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 text-[#EAE2D8] text-xs font-myanmar font-semibold transition-colors min-h-[44px]"
                  >
                    <Download className="w-4 h-4 text-[#F7C948] shrink-0" />
                    <span>{langMode === 'pao' ? 'Download' : 'ဒေါင်းလုဒ်'}</span>
                  </button>
                </div>
              </div>

              {/* Contact & About */}
              <div className="px-3 pt-3 pb-4 mt-2 border-t border-white/10">
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenContact();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left text-[#EAE2D8] hover:bg-white/8 transition-colors min-h-[48px]"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#3B82A6]/25 text-[#6CC2ED] flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-myanmar text-sm leading-tight">
                          {langMode === 'pao' ? 'ဆက်သွယ်ႏရန်ႏ' : 'ဆက်သွယ်ရန်'}
                        </span>
                        {langMode === 'both' && (
                          <span className="block font-myanmar text-[11px] text-[#A89B8F] leading-tight mt-0.5">
                            ဆက်သွယ်ႏရန်ႏ · Email &amp; Facebook
                          </span>
                        )}
                      </span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#A89B8F]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAbout();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left text-[#EAE2D8] hover:bg-white/8 transition-colors min-h-[48px]"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#F59E2D]/20 text-[#F7C948] flex items-center justify-center shrink-0">
                        <Info className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-myanmar text-sm leading-tight">
                          {langMode === 'pao' ? 'ဆော့ဝဲခရာႏ' : 'အကြောင်း'}
                        </span>
                        {langMode === 'both' && (
                          <span className="block font-myanmar text-[11px] text-[#A89B8F] leading-tight mt-0.5">
                            ခရာႏ · {CREATOR_INFO.namePao}
                          </span>
                        )}
                      </span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#A89B8F]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Footer Credit */}
            <div className="px-5 py-4 border-t border-white/10 text-[11px] text-[#9E9185] font-myanmar pb-safe">
              ဖန်ဆင်ꩻသား · <span className="text-[#EAE2D8] font-semibold">{CREATOR_INFO.namePao}</span>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface InfoModalProps {
  mode: 'contact' | 'about' | null;
  langMode: LangDisplayMode;
  onClose: () => void;
  onSwitchMode: (mode: 'contact' | 'about') => void;
}

export function InfoModal({ mode, langMode, onClose, onSwitchMode }: InfoModalProps) {
  const [copied, setCopied] = useState<'email' | 'fb' | null>(null);

  const copyText = async (key: 'email' | 'fb', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-[#FDFBF7] rounded-t-3xl sm:rounded-3xl border border-[#E8DFD3] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-white border-b border-[#EFE7DB] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {mode === 'contact' ? (
                  <span className="w-9 h-9 rounded-xl bg-[#EAF4FA] text-[#2B76A1] flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </span>
                ) : (
                  <span className="w-9 h-9 rounded-xl bg-[#FFF4E0] text-[#C9760E] flex items-center justify-center">
                    <Info className="w-4 h-4" />
                  </span>
                )}
                <div>
                  <h2 className="font-myanmar font-bold text-base text-[#2A211B]">
                    {mode === 'contact'
                      ? langMode === 'pao'
                        ? 'ဆက်သွယ်ႏရန်ႏ'
                        : 'ဆက်သွယ်ရန် · ဆက်သွယ်ႏရန်ႏ'
                      : langMode === 'pao'
                        ? 'ဆော့ဝဲခရာႏ'
                        : 'အကြောင်း · ဆော့ဝဲခရာႏ'}
                  </h2>
                  <p className="text-[11px] text-[#786A5F] font-myanmar">
                    Khai Pao · တရုတ်စကား ({CREATOR_INFO.namePao})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C5047] hover:bg-[#F4EEE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            {mode === 'contact' ? (
              <div className="p-5 space-y-4">
                <p className="text-xs sm:text-sm text-[#5C5047] font-myanmar leading-relaxed">
                  {langMode === 'pao'
                    ? 'အကျံႏဉာဏ်ႏ မွေးတဝ်း ကွီထဲင်းငဝ်းရာႏဖုံႏနဝ်ꩻ ဆက်သွယ်ႏလွဉ်နွောင်ꩻဒျာႏ အီးမေးလ် တွမ်ႏ Facebook ကိုသြ။'
                    : 'အကြံပြုလိုသည်များ သို့မဟုတ် စကားစုအသစ် ထပ်ထည့်လိုပါက အောက်ပါ Email နှင့် Facebook မှတစ်ဆင့် ဆက်သွယ်နိုင်ပါသည်။'}
                </p>

                {/* Email Card */}
                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#786A5F]">Email</span>
                    <button
                      type="button"
                      onClick={() => copyText('email', CREATOR_INFO.email)}
                      className="flex items-center gap-1 text-xs font-medium text-[#5C5047] hover:text-[#2A211B] px-2 py-1 rounded-lg bg-[#FAF6F0]"
                    >
                      {copied === 'email' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#217845]" />
                          <span className="font-myanmar text-[#217845]">ကူးပြီး</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-[#2A211B] break-all">
                    {CREATOR_INFO.email}
                  </div>
                  <a
                    href={`mailto:${CREATOR_INFO.email}`}
                    className="w-full py-2.5 px-4 rounded-xl tactile-btn-amber text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 min-h-[42px]"
                  >
                    <Mail className="w-4 h-4" />
                    <span className="font-myanmar">Email ပို့ရန်</span>
                  </a>
                </div>

                {/* Facebook Card */}
                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#786A5F]">Facebook</span>
                    <button
                      type="button"
                      onClick={() => copyText('fb', CREATOR_INFO.facebookUrl)}
                      className="flex items-center gap-1 text-xs font-medium text-[#5C5047] hover:text-[#2A211B] px-2 py-1 rounded-lg bg-[#FAF6F0]"
                    >
                      {copied === 'fb' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#217845]" />
                          <span className="font-myanmar text-[#217845]">ကူးပြီး</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-xs sm:text-sm text-[#4A3F37] break-all">
                    {CREATOR_INFO.facebookUrl}
                  </div>
                  <a
                    href={CREATOR_INFO.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#1877F2] hover:bg-[#1465CF] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 min-h-[42px] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="font-myanmar">Facebook ဖွင့်ရန်</span>
                  </a>
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onSwitchMode('about')}
                    className="text-xs font-myanmar font-semibold text-[#B45309] hover:underline"
                  >
                    အကြောင်း (ဆော့ဝဲခရာႏ) ဖတ်ရန် →
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-4 pb-safe">
                <div className="flex items-center gap-3.5 bg-[#FFF6E8] border border-[#F3D8AC] rounded-2xl p-4">
                  <PandaMascot pose="portrait" className="w-16 h-16 shrink-0" />
                  <div>
                    <div className="font-myanmar font-bold text-base text-[#2A211B]">
                      Khai Pao · တရုတ်စကား
                    </div>
                    <div className="font-myanmar text-xs text-[#786A5F] mt-0.5 flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-[#E05259] fill-[#E05259]" />
                      <span>ဖန်ဆင်ꩻသား · {CREATOR_INFO.namePao}</span>
                    </div>
                  </div>
                </div>

                {/* Exact Pa'O Creator Message */}
                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="text-[11px] font-myanmar font-bold text-[#0F766E]">
                    ပအိုဝ်ႏစာ (ဖန်ဆင်ꩻသားငဝ်းမိန်း)
                  </div>
                  <p className="font-myanmar text-sm sm:text-[15px] text-[#2A211B] leading-[1.9]">
                    {CREATOR_INFO.aboutPao}
                  </p>

                  {langMode !== 'pao' && (
                    <div className="pt-3 border-t border-[#F0E8DC] space-y-1.5">
                      <div className="text-[11px] font-myanmar font-bold text-[#B45309]">
                        မြန်မာဘာသာပြန်
                      </div>
                      <p className="font-myanmar text-xs sm:text-sm text-[#5C5047] leading-[1.85]">
                        {CREATOR_INFO.aboutMy}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onSwitchMode('contact')}
                    className="px-4 py-2.5 rounded-xl bg-[#F2ECE3] hover:bg-[#E7DDD0] text-[#2A211B] text-xs font-myanmar font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>ဆက်သွယ်ရန်</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl bg-[#231B16] hover:bg-[#3A2D25] text-white text-xs font-myanmar font-semibold min-h-[40px]"
                  >
                    ပိတ်မည်
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
