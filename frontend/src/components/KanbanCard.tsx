"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import confetti from "canvas-confetti";
import type { Card } from "@/lib/kanban";

type KanbanCardProps = {
  card: Card;
  columnId: string;
  onDelete?: (columnId: string, cardId: string) => void;
  onToggleComplete?: (cardId: string) => void;
};

export const KanbanCard = ({ card, columnId, onDelete, onToggleComplete }: KanbanCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isCompletedColumn = columnId === "col-completed";

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isCompletedColumn) {
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#6366F1", "#10B981", "#F59E0B", "#F43F5E"],
        });
      } catch {
        // Fallback
      }
    }

    if (onToggleComplete) {
      onToggleComplete(card.id);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative flex flex-col gap-2.5 rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:shadow-md ${
        isDragging
          ? "opacity-40 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/50 scale-102"
          : isCompletedColumn
          ? "border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/20 hover:border-emerald-200"
          : "border-[var(--border-light)] dark:border-gray-800 bg-white dark:bg-[#222228] hover:border-indigo-200 dark:hover:border-indigo-900"
      }`}
    >
      {/* Top Tag Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {card.subject && (
            <span
              className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: `${card.subjectColor || "#6366F1"}25`,
                color: card.subjectColor || "#6366F1",
              }}
            >
              {card.subject}
            </span>
          )}
          {card.isAiGenerated && (
            <span className="rounded-md bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50">
              🪄 AI
            </span>
          )}
        </div>

        {card.estimatedMinutes && (
          <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
            ⏱️ {card.estimatedMinutes}m
          </span>
        )}
      </div>

      {/* Title & Details with Checkbox */}
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleCheckboxClick}
          onPointerDown={(e) => e.stopPropagation()}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200 active:scale-90 ${
            isCompletedColumn
              ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
              : "border-gray-300 dark:border-gray-600 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
          }`}
          title={isCompletedColumn ? "Mark incomplete" : "Mark completed (moves to Completed column)"}
          aria-label="Toggle Complete"
        >
          {isCompletedColumn ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          ) : (
            <span className="opacity-0 group-hover:opacity-100 text-emerald-600 dark:text-emerald-400 text-xs font-bold">✓</span>
          )}
        </button>

        <div className="flex-1">
          <h3 className={`text-sm font-semibold text-gray-900 dark:text-gray-100 leading-snug ${isCompletedColumn ? "line-through text-gray-400 dark:text-gray-500" : ""}`}>
            {card.title}
          </h3>
          {card.details && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-300 line-clamp-2 leading-relaxed">
              {card.details}
            </p>
          )}
        </div>
      </div>

      {/* Due Date & Delete Action */}
      <div className="flex items-center justify-between pt-1 text-[11px] text-gray-400 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800/60 mt-1">
        <span>{card.dueDate ? `📅 ${card.dueDate}` : ""}</span>
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(columnId, card.id);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 dark:hover:text-red-400 transition text-[11px] font-medium"
            aria-label="Delete card"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};
