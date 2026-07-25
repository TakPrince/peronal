"use client";

import { useState } from "react";
import { SUBJECT_OPTIONS } from "@/lib/kanban";

type NewCardFormProps = {
  onAddCard: (title: string, details: string, subject?: string, subjectColor?: string, estimatedMinutes?: number) => void;
  onCancel: () => void;
};

const PALETTE = [
  "#6366F1", // Indigo
  "#10B981", // Emerald
  "#F43F5E", // Rose
  "#0EA5E9", // Sky
  "#F59E0B", // Amber
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#14B8A6", // Teal
];

export const NewCardForm = ({ onAddCard, onCancel }: NewCardFormProps) => {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [subjectName, setSubjectName] = useState(SUBJECT_OPTIONS[0].name);
  const [subjectColor, setSubjectColor] = useState(SUBJECT_OPTIONS[0].color);
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [isCustomMode, setIsCustomMode] = useState(false);

  const handleSelectPreset = (preset: { name: string; color: string }) => {
    setSubjectName(preset.name);
    setSubjectColor(preset.color);
    setIsCustomMode(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddCard(
      title.trim(),
      details.trim(),
      subjectName.trim() || "General",
      subjectColor,
      estimatedMinutes
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-2xl border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#222228] p-4 shadow-md transition-colors">
      <input
        type="text"
        placeholder="Task or Assignment title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-xl border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#2A2A32] px-3 py-2 text-sm font-semibold text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-500"
        autoFocus
      />

      <textarea
        placeholder="Task notes or study instructions..."
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        className="w-full rounded-xl border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#2A2A32] px-3 py-2 text-xs text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-500 resize-none h-14"
      />

      {/* Preset Subject Pills */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Subject Tag:
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {SUBJECT_OPTIONS.map((sub) => {
            const isSelected = !isCustomMode && subjectName === sub.name;
            return (
              <button
                key={sub.name}
                type="button"
                onClick={() => handleSelectPreset(sub)}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold uppercase transition ${
                  isSelected ? "ring-2 ring-indigo-500 shadow-sm opacity-100" : "opacity-70 hover:opacity-100"
                }`}
                style={{ backgroundColor: `${sub.color}25`, color: sub.color }}
              >
                {sub.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIsCustomMode(true)}
            className={`rounded-lg border px-2 py-1 text-[11px] font-bold uppercase transition ${
              isCustomMode
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "border-dashed border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-400"
            }`}
          >
            ✏️ Custom
          </button>
        </div>
      </div>

      {/* Custom Subject Name & Color Inputs */}
      {isCustomMode && (
        <div className="flex flex-col gap-2 rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/30 p-2.5 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Custom subject (e.g. BIO 101, ECON 202)..."
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2A2A32] px-2.5 py-1 text-xs font-semibold text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400">Badge Color:</span>
            {PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setSubjectColor(hex)}
                className={`h-4 w-4 rounded-full transition ${
                  subjectColor === hex ? "ring-2 ring-offset-1 ring-indigo-600 scale-110" : "opacity-75 hover:opacity-100"
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Estimated Study Time */}
      <div className="flex items-center justify-between pt-1">
        <label className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
          Est. Study Duration:
        </label>
        <select
          value={estimatedMinutes}
          onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
          className="rounded-lg border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#2A2A32] px-2.5 py-1 text-xs font-semibold text-gray-900 dark:text-gray-100 outline-none focus:border-indigo-500"
        >
          <option value={15}>15 mins</option>
          <option value={30}>30 mins</option>
          <option value={45}>45 mins</option>
          <option value={60}>60 mins</option>
          <option value={90}>90 mins</option>
        </select>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-light)] dark:border-gray-800">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          Add Task
        </button>
      </div>
    </form>
  );
};
