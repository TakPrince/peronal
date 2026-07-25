"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { KanbanCard } from "@/components/KanbanCard";
import { NewCardForm } from "@/components/NewCardForm";
import type { Card, Column } from "@/lib/kanban";

type KanbanColumnProps = {
  column: Column;
  cards: Card[];
  onRename: (columnId: string, title: string) => void;
  onAddCard: (
    columnId: string,
    title: string,
    details: string,
    subject?: string,
    subjectColor?: string,
    estimatedMinutes?: number
  ) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
  onToggleCompleteCard?: (cardId: string) => void;
};

export const KanbanColumn = ({
  column,
  cards,
  onRename,
  onAddCard,
  onDeleteCard,
  onToggleCompleteCard,
}: KanbanColumnProps) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(column.title);
  const [isAddingCard, setIsAddingCard] = useState(false);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  const handleTitleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (titleInput.trim()) {
      onRename(column.id, titleInput.trim());
    } else {
      setTitleInput(column.title);
    }
    setIsEditingTitle(false);
  };

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-4 rounded-3xl border p-4 shadow-sm backdrop-blur-md transition-colors ${
        isOver
          ? "border-indigo-400 bg-indigo-50/30 dark:bg-indigo-950/30"
          : "border-[var(--border-light)] dark:border-gray-800 bg-white/60 dark:bg-[#1A1A1E]/80"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-2">
        {isEditingTitle ? (
          <form onSubmit={handleTitleSubmit} className="flex-1">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              className="w-full rounded-lg border border-indigo-300 dark:border-indigo-600 bg-white dark:bg-[#25252C] px-2 py-1 text-sm font-bold text-gray-900 dark:text-gray-100 outline-none"
              autoFocus
            />
          </form>
        ) : (
          <div className="flex items-center gap-2">
            <h2
              onClick={() => setIsEditingTitle(true)}
              className="cursor-pointer font-display text-base font-bold text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              title="Click to rename"
            >
              {column.title}
            </h2>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-semibold text-gray-600 dark:text-gray-300">
              {cards.length}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsAddingCard(true)}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 transition hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white"
          title="Add task"
        >
          +
        </button>
      </div>

      {/* Add Card Form */}
      {isAddingCard && (
        <NewCardForm
          onAddCard={(title, details, subject, subjectColor, estimatedMinutes) => {
            onAddCard(column.id, title, details, subject, subjectColor, estimatedMinutes);
            setIsAddingCard(false);
          }}
          onCancel={() => setIsAddingCard(false)}
        />
      )}

      {/* Cards List */}
      <SortableContext
        items={column.cardIds}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-1 flex-col gap-3 min-h-[150px]">
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              columnId={column.id}
              onDelete={onDeleteCard}
              onToggleComplete={onToggleCompleteCard}
            />
          ))}
          {cards.length === 0 && !isAddingCard && (
            <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 p-6 text-center text-xs font-medium text-gray-400 dark:text-gray-500">
              No tasks in this stage
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};
