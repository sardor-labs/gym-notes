import React, { useState } from 'react';
import type { WorkoutTemplate, ExerciseItem } from '../types';
import { 
  Play, 
  Plus, 
  ChevronDown, 
  ChevronUp, 
  Trash2, 
  Minus, 
  CalendarRange,
  Sparkles,
  X
} from 'lucide-react';
import { STARTER_FULL_BODY_TEMPLATES } from '../data/defaultTemplates';

interface TemplatesViewProps {
  templates: WorkoutTemplate[];
  exercises: ExerciseItem[];
  onStartTemplate: (template: WorkoutTemplate) => void;
  onOpenTechnique: (exercise: ExerciseItem) => void;
  onUpdateTemplates: (updated: WorkoutTemplate[]) => void;
  onOpenAddExerciseToDay: (templateId: string) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  exercises,
  onStartTemplate,
  onOpenTechnique,
  onUpdateTemplates,
  onOpenAddExerciseToDay,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(templates[0]?.id || null);
  const [showNewDayModal, setShowNewDayModal] = useState(false);
  const [newDayTitle, setNewDayTitle] = useState('');
  const [newDayBadge, setNewDayBadge] = useState('');

  const exerciseMap = new Map<string, ExerciseItem>();
  exercises.forEach(ex => exerciseMap.set(ex.id, ex));

  // Open creation modal with smart defaults
  const handleOpenCreateModal = () => {
    const nextNum = templates.length + 1;
    setNewDayTitle(`Day ${nextNum}`);
    setNewDayBadge(`${nextNum}-kun`);
    setShowNewDayModal(true);
  };

  // Remove an exercise from a specific Day
  const handleRemoveExerciseFromDay = (templateId: string, exIndex: number) => {
    const updated = templates.map(t => {
      if (t.id === templateId) {
        const newExercises = [...t.exercises];
        newExercises.splice(exIndex, 1);
        return { ...t, exercises: newExercises };
      }
      return t;
    });
    onUpdateTemplates(updated);
  };

  // Adjust sets count for an exercise in a Day
  const handleAdjustSets = (templateId: string, exIndex: number, delta: number) => {
    const updated = templates.map(t => {
      if (t.id === templateId) {
        const newExercises = [...t.exercises];
        const cur = newExercises[exIndex].setsCount;
        newExercises[exIndex] = {
          ...newExercises[exIndex],
          setsCount: Math.max(1, cur + delta),
        };
        return { ...t, exercises: newExercises };
      }
      return t;
    });
    onUpdateTemplates(updated);
  };

  // Update target reps string
  const handleUpdateReps = (templateId: string, exIndex: number, repsStr: string) => {
    const updated = templates.map(t => {
      if (t.id === templateId) {
        const newExercises = [...t.exercises];
        newExercises[exIndex] = {
          ...newExercises[exIndex],
          targetReps: repsStr,
        };
        return { ...t, exercises: newExercises };
      }
      return t;
    });
    onUpdateTemplates(updated);
  };

  // Delete an entire Day / Routine
  const handleDeleteDay = (templateId: string) => {
    if (confirm("Ushbu kunni o'chirmoqchimisiz?")) {
      const updated = templates.filter(t => t.id !== templateId);
      onUpdateTemplates(updated);
    }
  };

  // Load optional 3-day Full Body starter plan
  const handleLoadStarterPlan = () => {
    const existingIds = new Set(templates.map(t => t.id));
    const now = Date.now();
    const cloned: WorkoutTemplate[] = STARTER_FULL_BODY_TEMPLATES.map(tpl => ({
      ...tpl,
      id: existingIds.has(tpl.id) ? `${tpl.id}-${now}` : tpl.id,
      exercises: tpl.exercises.map(ex => ({ ...ex })),
    }));
    onUpdateTemplates([...templates, ...cloned]);
    setExpandedId(cloned[0].id);
    setShowNewDayModal(false);
  };

  // Create a brand new Day
  const handleCreateNewDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDayTitle.trim()) return;

    const newTemplate: WorkoutTemplate = {
      id: `day-${Date.now()}`,
      name: newDayTitle.trim(),
      description: "O'zingiz tuzgan mashg'ulot dasturi",
      dayBadge: newDayBadge.trim() || `${templates.length + 1}-kun`,
      exercises: [],
      isCustom: true,
    };

    const updated = [...templates, newTemplate];
    onUpdateTemplates(updated);
    setExpandedId(newTemplate.id);
    setNewDayTitle('');
    setNewDayBadge('');
    setShowNewDayModal(false);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-base font-bold text-white">Mashg'ulot kunlari</h2>
          <p className="text-xs text-slate-500">Kerakli mashqlarni tanlab qo'shib boring</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus size={15} /> Yangi kun
        </button>
      </div>

      {/* When no days exist: Clean Empty State */}
      {templates.length === 0 ? (
        <div className="py-14 px-4 text-center border border-dashed border-[var(--border-subtle)] rounded-2xl bg-[var(--bg-card)]/50 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center">
            <CalendarRange size={24} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Mashg'ulot rejangizni boshlang</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Tayyor 3 kunlik Full Body rejasini 1 bosishda qo'shing yoki o'zingiz noldan tuzing.
            </p>
          </div>
          <div className="flex flex-col items-center gap-2 pt-1">
            <button
              onClick={handleLoadStarterPlan}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs inline-flex items-center gap-1.5 transition-colors shadow-sm w-full max-w-xs justify-center"
            >
              <Sparkles size={15} /> Tayyor 3 kunlik reja (Day 1–3)
            </button>
            <p className="text-[11px] text-slate-500">
              Day 1, Day 2, Day 3 • 26 ta mashq — keyin tahrirlash mumkin
            </p>
            <button
              onClick={handleOpenCreateModal}
              className="mt-1 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-white/10 border border-[var(--border-subtle)] text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors w-full max-w-xs justify-center"
            >
              <Plus size={15} /> O'zim noldan tuzaman (Day 1)
            </button>
          </div>
        </div>
      ) : (
        /* Days List */
        <div className="space-y-3">
          {templates.map((template) => {
            const isExpanded = expandedId === template.id;

            return (
              <div
                key={template.id}
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-emerald-500/30 rounded-xl overflow-hidden transition-all"
              >
                {/* Template Top Header */}
                <div 
                  className="p-4 cursor-pointer flex items-center justify-between"
                  onClick={() => setExpandedId(prev => prev === template.id ? null : template.id)}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 uppercase tracking-wide">
                        {template.dayBadge}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono-numbers">
                        {template.exercises.length} ta mashq
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{template.name}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (template.exercises.length === 0) {
                            onOpenAddExerciseToDay(template.id);
                          } else {
                            onStartTemplate(template);
                          }
                        }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Play size={13} className="fill-black" /> Boshlash
                    </button>
                    <button className="p-1.5 text-slate-500">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Exercises Breakdown & Editor */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-[var(--border-subtle)] space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      <span>Mashqlar ({template.exercises.length}):</span>
                      <span>Set / Takror</span>
                    </div>

                    {template.exercises.length === 0 ? (
                      <div className="py-6 text-center text-slate-500 border border-dashed border-[var(--border-subtle)] rounded-lg">
                        <p className="text-xs mb-2">Bu kunga hali mashq qo'shilmagan</p>
                        <button
                          onClick={() => onOpenAddExerciseToDay(template.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 font-semibold text-xs inline-flex items-center gap-1 hover:bg-emerald-500/20 transition-colors"
                        >
                          <Plus size={14} /> Mashq tanlab qo'shish
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {template.exercises.map((item, idx) => {
                          const ex = exerciseMap.get(item.exerciseId);
                          const name = ex ? ex.nameUz : item.exerciseId;

                          return (
                            <div
                              key={`${item.exerciseId}-${idx}`}
                              className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs hover:border-emerald-500/30 transition-colors"
                            >
                              <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
                                <span className="w-5 h-5 rounded-full bg-[var(--bg-surface)] text-slate-400 text-[10px] font-mono-numbers font-bold flex items-center justify-center flex-shrink-0">
                                  {idx + 1}
                                </span>
                                <div className="truncate">
                                  <span 
                                    className="font-semibold text-white hover:text-emerald-400 cursor-pointer transition-colors block truncate"
                                    onClick={() => ex && onOpenTechnique(ex)}
                                  >
                                    {name}
                                  </span>
                                  {ex && (
                                    <span className="text-[10px] text-slate-500 block">
                                      {ex.muscleGroup}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Stepper for Sets & Reps Editor */}
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {/* Sets stepper */}
                                <div className="flex items-center bg-[var(--bg-surface)] rounded-md border border-[var(--border-subtle)] p-0.5">
                                  <button
                                    onClick={() => handleAdjustSets(template.id, idx, -1)}
                                    className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-white"
                                    title="Set kamaytirish"
                                  >
                                    <Minus size={10} />
                                  </button>
                                  <span className="px-1.5 text-[11px] font-bold text-white font-mono-numbers">
                                    {item.setsCount}s
                                  </span>
                                  <button
                                    onClick={() => handleAdjustSets(template.id, idx, 1)}
                                    className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-white"
                                    title="Set qo'shish"
                                  >
                                    <Plus size={10} />
                                  </button>
                                </div>

                                {/* Target Reps input */}
                                <input
                                  type="text"
                                  value={item.targetReps}
                                  onChange={(e) => handleUpdateReps(template.id, idx, e.target.value)}
                                  className="w-14 py-1 text-center font-mono-numbers font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md text-emerald-400 text-[11px] focus:outline-none focus:border-emerald-500"
                                  title="Takrorlar soni"
                                />

                                {/* Remove exercise from Day */}
                                <button
                                  onClick={() => handleRemoveExerciseFromDay(template.id, idx)}
                                  className="p-1 rounded text-slate-600 hover:text-red-400 transition-colors"
                                  title="Bu mashqni olib tashlash"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Actions for this day */}
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        onClick={() => onOpenAddExerciseToDay(template.id)}
                        className="flex-1 py-2 rounded-lg bg-[var(--bg-surface)] hover:bg-white/10 border border-[var(--border-subtle)] hover:border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Plus size={14} /> Ushbu kunga mashq qo'shish
                      </button>

                      <button
                        onClick={() => handleDeleteDay(template.id)}
                        className="p-2 rounded-lg bg-[var(--bg-surface)] hover:bg-red-500/10 text-slate-500 hover:text-red-400 border border-[var(--border-subtle)] transition-colors"
                        title="Kunni o'chirish"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* Big Start Button */}
                    <button
                      onClick={() => {
                        if (template.exercises.length === 0) {
                          onOpenAddExerciseToDay(template.id);
                        } else {
                          onStartTemplate(template);
                        }
                      }}
                      className="w-full mt-2 py-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-black font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-emerald-500/30"
                    >
                      <Play size={14} className="fill-current" /> {template.name} mashg'ulotini boshlash
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal to create a new Day */}
      {showNewDayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-5 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <h3 className="text-sm font-bold text-white">
                Yangi mashg'ulot kuni
              </h3>
              <button onClick={() => setShowNewDayModal(false)} className="text-slate-500 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewDay} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Kun nomi *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: Day 1"
                  value={newDayTitle}
                  onChange={(e) => setNewDayTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Belgi (Badge)
                </label>
                <input
                  type="text"
                  placeholder="Masalan: 1-kun"
                  value={newDayBadge}
                  onChange={(e) => setNewDayBadge(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewDayModal(false)}
                  className="w-1/2 py-2 rounded-lg bg-[var(--bg-surface)] text-slate-400 text-xs font-semibold"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 rounded-lg bg-emerald-500 text-black text-xs font-bold"
                >
                  Yaratish
                </button>
              </div>
            </form>

            {!templates.some(t => t.id.startsWith('day-1-full-body')) && (
              <div className="border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  onClick={handleLoadStarterPlan}
                  className="w-full py-2 rounded-lg bg-[var(--bg-surface)] hover:bg-white/10 border border-[var(--border-subtle)] text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles size={14} /> Tayyor 3 kunlik rejani qo'shish (Day 1–3)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
