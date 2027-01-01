import React, { useEffect } from 'react';
import type { WorkoutSession, WeightUnit } from '../types';
import { Trophy, Clock, Flame, Dumbbell, ArrowRight, Cloud, Loader2 } from 'lucide-react';

interface WorkoutSummaryModalProps {
  session: WorkoutSession | null;
  isOpen: boolean;
  onSaveAndClose: () => void;
  weightUnit?: WeightUnit;
  showGooglePrompt?: boolean;
  isFirstWorkout?: boolean;
  authLoading?: boolean;
  onSaveAndSignInGoogle?: () => void;
}

export const WorkoutSummaryModal: React.FC<WorkoutSummaryModalProps> = ({
  session,
  isOpen,
  onSaveAndClose,
  weightUnit = 'kg',
  showGooglePrompt = false,
  isFirstWorkout = false,
  authLoading = false,
  onSaveAndSignInGoogle,
}) => {
  useEffect(() => {
    if (isOpen) {
      import('canvas-confetti')
        .then(({ default: confetti }) => {
          confetti({ particleCount: 80, spread: 60, origin: { y: 0.65 }, colors: ['#10b981', '#06b6d4', '#f59e0b'] });
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen || !session) return null;

  const durationSecs = session.endTime && session.startTime ? Math.floor((session.endTime - session.startTime) / 1000) : 0;
  const mins = Math.floor(durationSecs / 60);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="w-full max-w-sm bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-6 text-center space-y-5">
        <div className="w-14 h-14 rounded-xl bg-emerald-500/15 text-emerald-400 mx-auto flex items-center justify-center">
          <Trophy size={28} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">Mashg'ulot yakunlandi</h2>
          <p className="text-xs text-slate-500 mt-1">Natijalar saqlandi</p>
        </div>

        <div className="grid grid-cols-3 gap-2 bg-[var(--bg-main)] p-3 rounded-xl border border-[var(--border-subtle)]">
          <div>
            <div className="text-[9px] text-slate-600 font-semibold uppercase flex items-center justify-center gap-1"><Clock size={10} /> Vaqt</div>
            <div className="text-sm font-bold text-white font-mono-numbers mt-1">{mins} daq</div>
          </div>
          <div className="border-x border-[var(--border-subtle)]">
            <div className="text-[9px] text-slate-600 font-semibold uppercase flex items-center justify-center gap-1"><Flame size={10} /> Tonnaj</div>
            <div className="text-sm font-bold text-amber-400 font-mono-numbers mt-1">{session.totalVolume.toLocaleString()} {weightUnit}</div>
          </div>
          <div>
            <div className="text-[9px] text-slate-600 font-semibold uppercase flex items-center justify-center gap-1"><Dumbbell size={10} /> Set</div>
            <div className="text-sm font-bold text-emerald-400 font-mono-numbers mt-1">{session.totalSets}</div>
          </div>
        </div>

        <div className="text-left space-y-1.5 max-h-40 overflow-y-auto">
          {session.exercises.map((we, idx) => {
            const done = we.sets.filter(s => s.completed);
            const maxW = done.reduce((m, s) => Math.max(m, s.weight || 0), 0);
            return (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[11px]">
                <span className="font-medium text-white truncate max-w-[180px]">{we.exercise.nameUz}</span>
                <div className="text-slate-500 font-mono-numbers flex items-center gap-2">
                  <span>{done.length}s</span>
                  {maxW > 0 && <span className="text-emerald-400 font-semibold">{maxW}{weightUnit}</span>}
                </div>
              </div>
            );
          })}
        </div>

        {showGooglePrompt && onSaveAndSignInGoogle && (
          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3 text-left space-y-2.5">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <Cloud size={16} />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white leading-tight">
                  Natijangizni bulutda saqlab qo'ying
                </h4>
                <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                  {isFirstWorkout
                    ? "Birinchi mashg'ulotingiz va kunlaringiz yo'qolmasligi uchun Google orqali saqlang (ixtiyoriy)."
                    : "Tarix va mashg'ulot kunlaringiz yo'qolmasligi uchun Google orqali saqlang (ixtiyoriy)."}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={authLoading}
              onClick={onSaveAndSignInGoogle}
              className="w-full py-2 rounded-lg bg-[var(--bg-surface)] hover:bg-white/10 border border-emerald-500/30 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
            >
              {authLoading ? <Loader2 size={13} className="animate-spin" /> : <Cloud size={13} />}
              <span>Google bilan saqlash</span>
            </button>
          </div>
        )}

        <button onClick={onSaveAndClose} className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
          Saqlash <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
