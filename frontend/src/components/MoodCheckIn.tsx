"use client";

import { useEffect, useState } from "react";

type TimePhase = "morning" | "afternoon" | "evening" | "night";

const MOOD_DATA: Record<string, { emoji: string; label: string; quotes: Record<TimePhase, string> }> = {
  energized: {
    emoji: "😊",
    label: "Energized",
    quotes: {
      morning: "Prime time for your toughest subject! Tackle complex problem sets now.",
      afternoon: "High energy afternoon! Perfect for coding projects & writing essays.",
      evening: "Great energy level! Knock out your remaining high-priority tasks.",
      night: "Strong late-night energy! Stay focused, but remember to sleep on time.",
    },
  },
  focused: {
    emoji: "☕",
    label: "Focused",
    quotes: {
      morning: "Deep study mode activated. Perfect state for absorption & learning.",
      afternoon: "Solid afternoon concentration. Ideal for Pomodoro focus sprints.",
      evening: "Quiet evening focus. Excellent time for reviewing lecture notes.",
      night: "Late night flow state. Tackle one clear task before winding down.",
    },
  },
  calm: {
    emoji: "🌿",
    label: "Calm",
    quotes: {
      morning: "Steady morning pace. Consistent daily steps build massive semester gains.",
      afternoon: "Balanced afternoon mind. Great for methodical reading & flashcards.",
      evening: "Relaxed evening mood. Review what you accomplished today.",
      night: "Peaceful late night. Keep study light & prepare your mind for rest.",
    },
  },
  sleepy: {
    emoji: "😴",
    label: "Sleepy",
    quotes: {
      morning: "Morning grogginess! Grab water, stretch, and start with an easy task.",
      afternoon: "Post-lunch energy dip! Try a 10-minute walk or quick break.",
      evening: "Fading evening stamina. Switch to light revision or flashcards.",
      night: "Late night fatigue. Consider calling it a day—sleep consolidates memory!",
    },
  },
  overwhelmed: {
    emoji: "🌊",
    label: "Overwhelmed",
    quotes: {
      morning: "Take a deep breath. Ask AI Companion to break your assignment into micro-tasks!",
      afternoon: "Focus on just ONE 15-minute task. Small progress beats no progress.",
      evening: "Don't stress over what's left. Prioritize your single most urgent deadline.",
      night: "Nighttime overload is natural. Write down tomorrow's plan & rest your brain.",
    },
  },
};

export const MoodCheckIn = () => {
  const [selectedMood, setSelectedMood] = useState<string>("focused");
  const [timePhase, setTimePhase] = useState<TimePhase>("morning");

  // Calculate dynamic time phase based on current local hour
  useEffect(() => {
    const updatePhase = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) {
        setTimePhase("morning");
      } else if (hour >= 12 && hour < 17) {
        setTimePhase("afternoon");
      } else if (hour >= 17 && hour < 21) {
        setTimePhase("evening");
      } else {
        setTimePhase("night");
      }
    };

    updatePhase();
    const interval = setInterval(updatePhase, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const getHeaderTitle = () => {
    switch (timePhase) {
      case "morning":
        return "Morning Mood Check-in ☀️";
      case "afternoon":
        return "Afternoon Energy Check-in ☕";
      case "evening":
        return "Evening Study Check-in 🌆";
      case "night":
        return "Late Night Study Check-in 🌙";
    }
  };

  const currentMoodObj = MOOD_DATA[selectedMood] || MOOD_DATA.focused;
  const currentQuote = currentMoodObj.quotes[timePhase];

  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-[var(--border-light)] dark:border-gray-800 bg-white/70 dark:bg-[#1E1E24]/90 p-4 shadow-sm backdrop-blur-md transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {getHeaderTitle()}
        </span>
        <span className="text-xs font-medium italic text-indigo-600 dark:text-indigo-400 transition-all duration-300">
          {currentQuote}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {Object.entries(MOOD_DATA).map(([id, mood]) => {
          const isSelected = selectedMood === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedMood(id)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                isSelected
                  ? "bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-500/20"
                  : "border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#282830] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              <span>{mood.emoji}</span>
              <span>{mood.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
