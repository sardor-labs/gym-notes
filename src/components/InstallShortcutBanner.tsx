import { useState, useEffect } from 'react';
import { Smartphone, Download, X, Share2, PlusSquare } from 'lucide-react';

const DISMISS_STORAGE_KEY = 'gymnotes_install_banner_dismissed';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const checkIsStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone)
  );
};

const checkIsDismissed = (): boolean => {
  try {
    return localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

export const InstallShortcutBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => checkIsDismissed());
  const [isStandalone] = useState<boolean>(() => checkIsStandalone());

  useEffect(() => {
    if (isStandalone) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, [isStandalone]);

  if (isStandalone || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      // Show manual instructions for iOS or other browsers
      setShowIosInstructions(true);
    }
  };

  return (
    <>
      {/* Banner */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-3.5 mb-5 flex items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <Smartphone size={20} />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
              Telefon ekraniga shortcut qo'shish
            </h4>
            <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
              Zalda ilova kabi darhol ochilishi uchun ekraningizga o'rnating
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleInstallClick}
            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 transition-all"
          >
            <Download size={14} /> O'rnatish
          </button>
          <button
            onClick={handleDismiss}
            className="p-1.5 text-slate-500 hover:text-white rounded-lg transition-colors"
            title="Yopish"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Manual Instructions Modal (For iOS / browsers without prompt) */}
      {showIosInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl p-5 max-w-sm w-full text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-400 mx-auto flex items-center justify-center">
              <PlusSquare size={28} />
            </div>

            <h3 className="text-lg font-bold text-white">
              Bosh ekranga qanday qo'shiladi?
            </h3>

            <div className="text-left text-xs text-slate-300 space-y-2.5 bg-[var(--bg-main)] p-3.5 rounded-2xl border border-[var(--border-subtle)]">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                  1
                </span>
                <span>Brauzeringizning pastki yoki yuqori menyusini oching (Chrome'da <strong className="text-white">⋮</strong> yoki Safari'da <Share2 size={13} className="inline text-blue-400" /> Ulashish).</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                  2
                </span>
                <span>Ro'yxatdan <strong className="text-white font-semibold">"Bosh ekranga qo'shish" (Add to Home Screen)</strong> tugmasini tanlang.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                  3
                </span>
                <span>Ekraningizda <strong>GymNotes</strong> ilova belgisi paydo bo'ladi!</span>
              </div>
            </div>

            <button
              onClick={() => setShowIosInstructions(false)}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs"
            >
              Tushundim
            </button>
          </div>
        </div>
      )}
    </>
  );
};
