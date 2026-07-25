"use client";

import { useEffect, useState } from "react";

type PomodoroTimerProps = {
  username?: string;
  onSessionComplete?: (minutes: number) => void;
};

export const PomodoroTimer = ({ username = "Alex", onSessionComplete }: PomodoroTimerProps) => {
  const FOCUS_TIME = 25 * 60;
  const BREAK_TIME = 5 * 60;

  const storageKey = `student_companion_pomo_sessions_${username}`;

  const [timeLeft, setTimeLeft] = useState(FOCUS_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [completedSessions, setCompletedSessions] = useState(0);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored !== null) {
        setCompletedSessions(parseInt(stored, 10) || 0);
      }
    } catch {
      // Fallback
    }
  }, [storageKey]);

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      try {
        const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.8);
      } catch {
        // Fallback
      }

      if (mode === "focus") {
        setCompletedSessions((prev) => {
          const nextCount = prev + 1;
          try {
            localStorage.setItem(storageKey, nextCount.toString());
          } catch {
            // Ignore
          }
          return nextCount;
        });

        if (onSessionComplete) onSessionComplete(25);
        setMode("break");
        setTimeLeft(BREAK_TIME);
      } else {
        setMode("focus");
        setTimeLeft(FOCUS_TIME);
      }
      setIsRunning(false);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, timeLeft, mode, onSessionComplete, storageKey]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === "focus" ? FOCUS_TIME : BREAK_TIME);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  const totalTime = mode === "focus" ? FOCUS_TIME : BREAK_TIME;
  const progressPercent = ((totalTime - timeLeft) / totalTime) * 100;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[var(--border-light)] dark:border-gray-800 bg-white/70 dark:bg-[#1E1E24]/90 p-4 shadow-sm backdrop-blur-md transition-colors">
      <div className="flex items-center gap-3">
        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-bold text-sm border border-amber-200 dark:border-amber-900/50">
          <svg
            className="absolute inset-0 h-full w-full -rotate-90 text-amber-500"
            viewBox="0 0 36 36"
          >
            <path
              className="text-amber-100 dark:text-amber-950"
              strokeWidth="3"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              strokeDasharray={`${progressPercent}, 100`}
              strokeWidth="3"
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          ⏱️
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {mode === "focus" ? "Focus Sprint" : "Rest Break"}
            </span>
            <span className="rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              {completedSessions} {completedSessions === 1 ? "session" : "sessions"} done
            </span>
          </div>
          <p className="font-display text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            {formattedTime}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTimer}
          className={`rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition active:scale-95 ${
            isRunning
              ? "bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500"
              : "bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          }`}
        >
          {isRunning ? "Pause" : "Start Focus"}
        </button>
        <button
          type="button"
          onClick={resetTimer}
          className="rounded-xl border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#282830] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 transition hover:text-gray-900 dark:hover:text-white"
        >
          Reset
        </button>
      </div>
    </div>
  );
};
