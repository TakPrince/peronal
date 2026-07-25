"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { KanbanColumn } from "@/components/KanbanColumn";
import { KanbanCardPreview } from "@/components/KanbanCardPreview";
import { AiSidebar } from "@/components/AiSidebar";
import { PomodoroTimer } from "@/components/PomodoroTimer";
import { MoodCheckIn } from "@/components/MoodCheckIn";
import { createId, initialData, moveCard, type BoardData } from "@/lib/kanban";
import { buildApiUrl } from "@/lib/api";

type KanbanBoardProps = {
  onLogout?: () => void;
  username?: string;
};

export const KanbanBoard = ({ onLogout, username = "Radhi" }: KanbanBoardProps) => {
  const [board, setBoard] = useState<BoardData>(initialData);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasLoadedInitialBoard, setHasLoadedInitialBoard] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [streakDays, setStreakDays] = useState(1);
  const [greetingText, setGreetingText] = useState("Good morning");
  const [greetingEmoji, setGreetingEmoji] = useState("☀️");
  const hasPersistedOnce = useRef(false);

  const streakStorageKey = `student_companion_streak_${username}`;

  // Helper to format today's date YYYY-MM-DD
  const getTodayString = () => new Date().toISOString().split("T")[0];

  const getDaysDiff = (dateStr1: string, dateStr2: string) => {
    const d1 = new Date(dateStr1);
    const d2 = new Date(dateStr2);
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // Calculate dynamic greeting according to current local time
  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) {
        setGreetingText("Good morning");
        setGreetingEmoji("☀️");
      } else if (hour >= 12 && hour < 17) {
        setGreetingText("Good afternoon");
        setGreetingEmoji("☕");
      } else if (hour >= 17 && hour < 21) {
        setGreetingText("Good evening");
        setGreetingEmoji("🌆");
      } else {
        setGreetingText("Good night");
        setGreetingEmoji("🌙");
      }
    };

    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  // Restore dynamic streak
  useEffect(() => {
    try {
      const stored = localStorage.getItem(streakStorageKey);
      const today = getTodayString();

      if (stored) {
        const parsed = JSON.parse(stored) as { streak: number; lastActiveDate: string };
        const diff = getDaysDiff(parsed.lastActiveDate, today);

        if (diff === 0) {
          setStreakDays(parsed.streak);
        } else if (diff === 1) {
          setStreakDays(parsed.streak);
        } else {
          setStreakDays(1);
          localStorage.setItem(streakStorageKey, JSON.stringify({ streak: 1, lastActiveDate: today }));
        }
      } else {
        setStreakDays(1);
        localStorage.setItem(streakStorageKey, JSON.stringify({ streak: 1, lastActiveDate: today }));
      }
    } catch {
      // Fallback
    }
  }, [streakStorageKey]);

  const registerActivity = useCallback(() => {
    try {
      const today = getTodayString();
      const stored = localStorage.getItem(streakStorageKey);
      let currentStreak = 1;
      let lastDate = "";

      if (stored) {
        const parsed = JSON.parse(stored) as { streak: number; lastActiveDate: string };
        currentStreak = parsed.streak;
        lastDate = parsed.lastActiveDate;
      }

      if (lastDate === today) {
        return;
      }

      const diff = lastDate ? getDaysDiff(lastDate, today) : 0;
      let newStreak = currentStreak;

      if (diff === 1) {
        newStreak = currentStreak + 1;
      } else if (diff > 1) {
        newStreak = 1;
      }

      setStreakDays(newStreak);
      localStorage.setItem(streakStorageKey, JSON.stringify({ streak: newStreak, lastActiveDate: today }));
    } catch {
      // Fallback
    }
  }, [streakStorageKey]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const cardsById = useMemo(() => board.cards, [board.cards]);

  useEffect(() => {
    let isCancelled = false;

    const loadBoard = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(buildApiUrl(`/api/board?username=${encodeURIComponent(username)}`));

        if (!response.ok) {
          throw new Error("Unable to load student board");
        }

        const data = (await response.json()) as BoardData;

        if (!isCancelled) {
          setBoard(data);
          setHasLoadedInitialBoard(true);
        }
      } catch {
        if (!isCancelled) {
          setError("Could not load board from server.");
          setHasLoadedInitialBoard(true);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadBoard();

    return () => {
      isCancelled = true;
    };
  }, [username]);

  useEffect(() => {
    if (!hasLoadedInitialBoard || isLoading) {
      return;
    }

    if (!hasPersistedOnce.current) {
      hasPersistedOnce.current = true;
      return;
    }

    const persistBoard = async () => {
      try {
        const response = await fetch(buildApiUrl(`/api/board?username=${encodeURIComponent(username)}`), {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(board),
        });

        if (!response.ok) {
          throw new Error("Unable to save board");
        }
      } catch {
        setError("Could not save board to server.");
      }
    };

    void persistBoard();
  }, [board, hasLoadedInitialBoard, isLoading, username]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);

    if (!over || active.id === over.id) {
      return;
    }

    setBoard((prev) => ({
      ...prev,
      columns: moveCard(prev.columns, active.id as string, over.id as string),
    }));

    registerActivity();
  };

  const handleToggleCompleteCard = (cardId: string) => {
    setBoard((prev) => {
      const sourceCol = prev.columns.find((col) => col.cardIds.includes(cardId));
      if (!sourceCol) return prev;

      const isCompleted = sourceCol.id === "col-completed";
      const targetColId = isCompleted ? "col-planned" : "col-completed";

      const newColumns = prev.columns.map((col) => {
        if (col.id === sourceCol.id) {
          return { ...col, cardIds: col.cardIds.filter((id) => id !== cardId) };
        }
        if (col.id === targetColId) {
          return { ...col, cardIds: [cardId, ...col.cardIds] };
        }
        return col;
      });

      return {
        ...prev,
        columns: newColumns,
      };
    });

    registerActivity();
  };

  const handleRenameColumn = (columnId: string, title: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((column) =>
        column.id === columnId ? { ...column, title } : column
      ),
    }));
  };

  const handleAddCard = (
    columnId: string,
    title: string,
    details: string,
    subject?: string,
    subjectColor?: string,
    estimatedMinutes?: number
  ) => {
    const id = createId("card");
    setBoard((prev) => ({
      ...prev,
      cards: {
        ...prev.cards,
        [id]: {
          id,
          title,
          details: details || "",
          subject,
          subjectColor,
          estimatedMinutes: estimatedMinutes || 30,
          dueDate: "Today",
        },
      },
      columns: prev.columns.map((column) =>
        column.id === columnId
          ? { ...column, cardIds: [...column.cardIds, id] }
          : column
      ),
    }));

    registerActivity();
  };

  const handleDeleteCard = (columnId: string, cardId: string) => {
    setBoard((prev) => {
      return {
        ...prev,
        cards: Object.fromEntries(
          Object.entries(prev.cards).filter(([id]) => id !== cardId)
        ),
        columns: prev.columns.map((column) =>
          column.id === columnId
            ? {
                ...column,
                cardIds: column.cardIds.filter((id) => id !== cardId),
              }
            : column
        ),
      };
    });
  };

  const activeCard = activeCardId ? cardsById[activeCardId] : null;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "dark bg-[#121214] text-gray-100" : "bg-[#FBF9F5] text-gray-900"}`}>
      {/* Background glowing gradients */}
      <div className={`pointer-events-none absolute left-0 top-0 h-[450px] w-[450px] -translate-x-1/3 -translate-y-1/3 rounded-full ${isDarkMode ? "bg-[radial-gradient(circle,_rgba(245,158,11,0.08)_0%,_transparent_70%)]" : "bg-[radial-gradient(circle,_rgba(245,158,11,0.18)_0%,_rgba(245,158,11,0.03)_60%,_transparent_70%)]"}`} />
      <div className={`pointer-events-none absolute right-0 top-1/4 h-[550px] w-[550px] translate-x-1/4 rounded-full ${isDarkMode ? "bg-[radial-gradient(circle,_rgba(99,102,241,0.08)_0%,_transparent_75%)]" : "bg-[radial-gradient(circle,_rgba(99,102,241,0.12)_0%,_rgba(99,102,241,0.03)_60%,_transparent_75%)]"}`} />

      <main className="relative mx-auto flex min-h-screen max-w-[1500px] flex-col gap-8 px-6 pb-16 pt-8">
        
        {/* Top Student Navigation Header */}
        <header className="flex flex-col gap-6 rounded-3xl border border-[var(--border-light)] bg-white/80 dark:bg-[#1A1A1E]/80 p-6 shadow-sm backdrop-blur-xl transition-colors">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-100 dark:bg-amber-900/40 px-3 py-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                  🎓 Semester Companion
                </span>
                <span className="flex items-center gap-1 rounded-full bg-orange-100 dark:bg-orange-900/40 px-3 py-1 text-xs font-bold text-orange-800 dark:text-orange-300 shadow-sm">
                  🔥 {streakDays} {streakDays === 1 ? "Day" : "Days"} Streak
                </span>
              </div>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
                {greetingText}, {username} {greetingEmoji}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                &quot;Small daily study steps lead to massive semester gains.&quot;
              </p>
            </div>

            <div className="flex items-center gap-3">
              {isLoading && <span className="text-xs font-semibold text-indigo-500 animate-pulse">Syncing...</span>}
              {error && <span className="text-xs font-semibold text-rose-500">{error}</span>}

              <button
                type="button"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="flex items-center gap-1.5 rounded-2xl border border-[var(--border-light)] bg-white dark:bg-[#25252C] dark:border-gray-700 px-3.5 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                {isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
              </button>

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-2xl border border-[var(--border-light)] bg-white dark:bg-[#25252C] dark:border-gray-700 px-3.5 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                >
                  Log Out
                </button>
              )}
            </div>
          </div>

          {/* Today's Focus Row: Mood Check-in + Pomodoro Timer */}
          <div className="grid gap-4 md:grid-cols-2">
            <MoodCheckIn />
            <PomodoroTimer username={username} onSessionComplete={() => registerActivity()} />
          </div>
        </header>

        {/* Student Planner Board */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <section className="grid gap-6 md:grid-cols-3">
            {board.columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                cards={column.cardIds
                  .map((cardId) => board.cards[cardId])
                  .filter((card): card is NonNullable<typeof card> => Boolean(card))}
                onRename={handleRenameColumn}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
                onToggleCompleteCard={handleToggleCompleteCard}
              />
            ))}
          </section>
          <DragOverlay>
            {activeCard ? (
              <div className="w-[300px]">
                <KanbanCardPreview card={activeCard} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Floating Proactive AI Assistant Drawer */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
          {isChatOpen ? (
            <div className="w-[360px] sm:w-[420px] h-[580px] bg-white dark:bg-[#1A1A1E] rounded-3xl border border-[var(--border-light)] dark:border-gray-700 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom duration-200">
              <AiSidebar
                username={username}
                board={board}
                onBoardUpdate={setBoard}
                onClose={() => setIsChatOpen(false)}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xl transition hover:scale-105 active:scale-95 animate-in fade-in zoom-in duration-200"
              aria-label="Open AI Companion"
            >
              <span className="text-xl">🪄</span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
};
