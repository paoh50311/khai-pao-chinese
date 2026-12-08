import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Share2,
  Download,
  X,
  Copy,
  Check,
  Smartphone,
  BookOpen,
  FileSpreadsheet,
  FileJson,
  ExternalLink,
} from 'lucide-react';
import type { LangDisplayMode, PhraseEntry } from '../types';
import { DAILY_PHRASES, PHRASE_ENTRIES } from '../data/curriculum';
import {
  APP_LINKS,
  copyToClipboard,
  downloadOfflineHtmlBook,
  downloadPhrasebookCsv,
  downloadPhrasebookJson,
  getAppShareMessage,
  shareContent,
} from '../utils/shareDownload';
import { isAndroidApkRuntime } from '../utils/audio';

interface ShareModalProps {
  open: boolean;
  langMode: LangDisplayMode;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function ShareModal({ open, langMode, onClose, onNotify }: ShareModalProps) {
  const [copied, setCopied] = useState<'msg' | 'link' | null>(null);
  const message = getAppShareMessage();

  const handleNativeShare = async () => {
    const result = await shareContent({
      title: APP_LINKS.appTitle,
      text: message,
      url: APP_LINKS.releasesLatestUrl,
    });
    if (result === 'copied') {
      setCopied('msg');
      onNotify(
        langMode === 'pao'
          ? 'ကူးယူထွူလဲဉ်း — Facebook / Messenger ကို ပို့နွောင်ꩻဒျာႏ'
          : 'မျှဝေရန် စာသားနှင့် လင့်ခ် ကူးယူပြီးပါပြီ!',
      );
      window.setTimeout(() => setCopied(null), 1800);
    } else if (result === 'shared') {
      onClose();
    }
  };

  const handleCopy = async (kind: 'msg' | 'link', value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(kind);
      onNotify(kind === 'link' ? 'ဒေါင်းလုဒ်လင့်ခ် ကူးယူပြီးပါပြီ!' : 'စာသား ကူးယူပြီးပါပြီ!');
      window.setTimeout(() => setCopied(null), 1800);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-[#FDFBF7] rounded-t-3xl sm:rounded-3xl border border-[#E8DFD3] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-white border-b border-[#EFE7DB] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#EAF8F0] text-[#217845] flex items-center justify-center">
                  <Share2 className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-myanmar font-bold text-base text-[#2A211B]">
                    {langMode === 'pao' ? 'မျှဝေႏဖေႏသွꩻပေႏ (Share)' : 'သူငယ်ချင်းများသို့ မျှဝေရန် (Share)'}
                  </h2>
                  <p className="text-[11px] text-[#786A5F] font-myanmar">
                    Khai Pao · တရုတ်စကား ({APP_LINKS.version})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share dialog"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C5047] hover:bg-[#F4EEE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 pb-safe">
              <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3.5 text-xs font-myanmar text-[#3C322B] whitespace-pre-line leading-relaxed select-all">
                {message}
              </div>

              <button
                type="button"
                onClick={handleNativeShare}
                className="w-full py-3 px-4 rounded-xl tactile-btn-amber text-sm font-myanmar font-bold flex items-center justify-center gap-2 min-h-[46px]"
              >
                <Share2 className="w-4 h-4" />
                <span>{langMode === 'pao' ? 'Share မျှဝေႏယိုခါ' : 'ယခု မျှဝေမည် (Share)'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy('msg', message)}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#E8DFD3] hover:border-[#F59E2D] text-xs font-myanmar font-semibold text-[#2A211B] flex items-center justify-center gap-1.5 min-h-[42px] transition-colors"
                >
                  {copied === 'msg' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#217845]" />
                      <span className="text-[#217845]">ကူးပြီး</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#786A5F]" />
                      <span>စာသားကူးရန်</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('link', APP_LINKS.releasesLatestUrl)}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#E8DFD3] hover:border-[#F59E2D] text-xs font-myanmar font-semibold text-[#2A211B] flex items-center justify-center gap-1.5 min-h-[42px] transition-colors"
                >
                  {copied === 'link' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#217845]" />
                      <span className="text-[#217845]">ကူးပြီး</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#786A5F]" />
                      <span>လင့်ခ်ကူးရန်</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface DownloadModalProps {
  open: boolean;
  langMode: LangDisplayMode;
  customPhrases: PhraseEntry[];
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function DownloadModal({
  open,
  langMode,
  customPhrases,
  onClose,
  onNotify,
}: DownloadModalProps) {
  const totalCount = PHRASE_ENTRIES.length + DAILY_PHRASES.length + customPhrases.length;
  const inApk = isAndroidApkRuntime();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-[#FDFBF7] rounded-t-3xl sm:rounded-3xl border border-[#E8DFD3] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-5 py-4 bg-white border-b border-[#EFE7DB] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#FFF4E0] text-[#C9760E] flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-myanmar font-bold text-base text-[#2A211B]">
                    {langMode === 'pao' ? 'ဒေါင်းလုဒ်ဆွဲရန်ႏ (Download)' : 'ဒေါင်းလုဒ်ဆွဲရန် (Download)'}
                  </h2>
                  <p className="text-[11px] text-[#786A5F] font-myanmar">
                    စကားလုံး {PHRASE_ENTRIES.length} + စကားပြော {DAILY_PHRASES.length}
                    {customPhrases.length > 0 ? ` + သိမ်းထားသည် ${customPhrases.length}` : ''} (စုစုပေါင်း {totalCount})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close download dialog"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C5047] hover:bg-[#F4EEE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 overflow-y-auto pb-safe">
              {/* Primary: Android APK from GitHub Releases */}
              <div className="bg-[#FFF6E8] border border-[#F3D8AC] rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#F59E2D] text-[#231B16] flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-myanmar font-bold text-sm text-[#2A211B]">
                      Android ဖုန်း APK (နောက်ဆုံးဗားရှင်း)
                    </div>
                    <p className="font-myanmar text-xs text-[#5C5047] mt-0.5 leading-relaxed">
                      GitHub Releases မှ APK အသစ်နှင့် ဖိုင်အားလုံးကို တိုက်ရိုက်ဒေါင်းလုဒ်ဆွဲနိုင်ပါသည်။
                    </p>
                  </div>
                </div>
                <a
                  href={APP_LINKS.releasesLatestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl tactile-btn-amber text-xs sm:text-sm font-myanmar font-bold flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Android APK ဒေါင်းရန် (GitHub Releases)</span>
                </a>
              </div>

              {/* Direct Phrasebook Exports */}
              <div className="pt-1 space-y-2">
                <div className="text-[11px] font-myanmar font-semibold text-[#786A5F] px-1">
                  {langMode === 'pao' ? 'အော့ဖ်လိုင်းစာအုပ် တွမ်ႏ ဖိုင်ဖုံႏ' : 'အော့ဖ်လိုင်း စကားစုဖိုင်များ ချက်ချင်းဒေါင်းရန်'}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    downloadOfflineHtmlBook(customPhrases);
                    onNotify('Offline စာအုပ် (.html) ဒေါင်းလုဒ်စတင်ပါပြီ!');
                  }}
                  className="w-full bg-white border border-[#E8DFD3] hover:border-[#F59E2D] rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left transition-colors min-h-[58px]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#EAF4FA] text-[#2B76A1] flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-myanmar font-semibold text-sm text-[#2A211B] truncate">
                        Offline စကားစုစာအုပ် (.html)
                      </span>
                      <span className="block font-myanmar text-[11px] text-[#786A5F] truncate">
                        အင်တာနက်မလို ရှာဖတ်·အသံနားထောင်နိုင် (Light/Dark ပါဝင်)
                      </span>
                    </span>
                  </span>
                  <Download className="w-4 h-4 text-[#786A5F] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadPhrasebookCsv(customPhrases);
                    onNotify('Excel / Sheets (.csv) ဒေါင်းလုဒ်စတင်ပါပြီ!');
                  }}
                  className="w-full bg-white border border-[#E8DFD3] hover:border-[#F59E2D] rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left transition-colors min-h-[58px]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#EAF8F0] text-[#217845] flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-myanmar font-semibold text-sm text-[#2A211B] truncate">
                        Excel / Google Sheets ဇယား (.csv)
                      </span>
                      <span className="block font-myanmar text-[11px] text-[#786A5F] truncate">
                        UTF-8 စကားလုံးနှင့် စကားပြောအားလုံး ဇယားဖိုင်
                      </span>
                    </span>
                  </span>
                  <Download className="w-4 h-4 text-[#786A5F] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadPhrasebookJson(customPhrases);
                    onNotify('JSON Database (.json) ဒေါင်းလုဒ်စတင်ပါပြီ!');
                  }}
                  className="w-full bg-white border border-[#E8DFD3] hover:border-[#F59E2D] rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left transition-colors min-h-[58px]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FAF6F0] text-[#B45309] flex items-center justify-center shrink-0">
                      <FileJson className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-myanmar font-semibold text-sm text-[#2A211B] truncate">
                        JSON Database (.json)
                      </span>
                      <span className="block font-myanmar text-[11px] text-[#786A5F] truncate">
                        ခယ်ႏ · ပအိုဝ်ႏ · မြန်မာ ဒေတာဖိုင်အပြည့်အစုံ
                      </span>
                    </span>
                  </span>
                  <Download className="w-4 h-4 text-[#786A5F] shrink-0" />
                </button>

                {inApk && (
                  <p className="font-myanmar text-[11px] text-[#786A5F] px-1 pt-1 leading-relaxed">
                    မှတ်ချက် — Android APK အတွင်း ဖိုင်တိုက်ရိုက်မသိမ်းပါက အပေါ်ရှိ <strong className="font-semibold text-[#2A211B]">GitHub Releases</strong> ခလုတ်မှတစ်ဆင့် Browser ဖြင့် ဒေါင်းလုဒ်ဆွဲနိုင်ပါသည်။
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
