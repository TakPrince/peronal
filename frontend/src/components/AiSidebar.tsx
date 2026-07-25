"use client";

import { useEffect, useState, useRef } from "react";
import { buildApiUrl } from "@/lib/api";
import type { BoardData } from "@/lib/kanban";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type AiSidebarProps = {
  username: string;
  board: BoardData;
  onBoardUpdate: (updatedBoard: BoardData) => void;
  onClose?: () => void;
};

const STUDENT_PROMPTS = [
  "Plan my study week for upcoming exams",
  "Break down CS 101 Tree Project into tasks",
  "Prepare a 3-day revision plan for MATH 201",
  "Reschedule past due tasks to today",
];

export const AiSidebar = ({ username, board, onBoardUpdate, onClose }: AiSidebarProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const storageKey = `student-companion-chat-history-${username}`;

  // Load chat history on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        setMessages(JSON.parse(stored) as ChatMessage[]);
      } else {
        setMessages([
          {
            role: "assistant",
            content: `Hello ${username}! 🎓 I'm your AI Study Companion. I can help you plan your week, break down assignments into sub-tasks, or create exam revision schedules!`,
          },
        ]);
      }
    } catch {
      // Fallback
    }
  }, [username, storageKey]);

  // Save chat history
  const saveMessages = (updatedMessages: ChatMessage[]) => {
    setMessages(updatedMessages);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(updatedMessages));
    } catch {
      // Silent catch
    }
  };

  useEffect(() => {
    if (messagesEndRef.current?.scrollIntoView) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const cleanText = text.trim();
    setInput("");
    setError("");

    const newMessages = [...messages, { role: "user", content: cleanText } as ChatMessage];
    saveMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch(buildApiUrl("/api/ai/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          message: cleanText,
          history: messages.slice(1),
        }),
      });

      if (!response.ok) {
        const errDetail = await response.json().catch(() => ({ detail: "Request failed" }));
        throw new Error(errDetail.detail || "Unable to contact your AI Study Companion.");
      }

      const data = (await response.json()) as { reply: string; board: BoardData | null };

      const finalMessages = [
        ...newMessages,
        { role: "assistant", content: data.reply } as ChatMessage,
      ];
      saveMessages(finalMessages);

      if (data.board) {
        onBoardUpdate(data.board);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error contacting AI.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setMessages([
      {
        role: "assistant",
        content: "Chat history cleared. What study goals shall we focus on next?",
      },
    ]);
    setError("");
  };

  return (
    <div className="flex h-full w-full flex-col rounded-[24px] border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#1A1A1E] shadow-2xl overflow-hidden transition-colors">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--border-light)] dark:border-gray-800 bg-gradient-to-r from-amber-50/50 to-indigo-50/50 dark:from-amber-950/20 dark:to-indigo-950/20 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white font-bold text-sm shadow-sm">
            🪄
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
              AI Study Companion
            </h2>
            <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
              Proactive • openai/gpt-oss-120b
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearChat}
            className="rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300"
          >
            Clear
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition p-1"
              aria-label="Minimize Chat"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gray-50/50 dark:bg-[#151518]">
        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={index}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                  isUser
                    ? "bg-indigo-600 text-white rounded-br-none"
                    : "bg-white dark:bg-[#25252C] text-gray-800 dark:text-gray-100 border border-[var(--border-light)] dark:border-gray-700 rounded-bl-none"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-none bg-white dark:bg-[#25252C] border border-[var(--border-light)] dark:border-gray-700 px-4 py-3 text-xs text-gray-400">
              <span className="inline-flex gap-1 items-center">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" style={{ animationDelay: "0ms" }} />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" style={{ animationDelay: "150ms" }} />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" style={{ animationDelay: "300ms" }} />
                <span className="ml-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">AI is thinking...</span>
              </span>
            </div>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Preset suggestions */}
      {messages.length <= 1 && !isLoading && (
        <div className="px-4 py-2 space-y-1.5 border-t border-[var(--border-light)] dark:border-gray-800 bg-white dark:bg-[#1A1A1E]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            Suggested Study Actions
          </p>
          <div className="flex flex-col gap-1">
            {STUDENT_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(prompt)}
                className="text-left w-full border border-[var(--border-light)] dark:border-gray-700 bg-gray-50 dark:bg-[#25252C] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-300 transition truncate"
              >
                🪄 {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="flex items-center border-t border-[var(--border-light)] dark:border-gray-800 p-2.5 bg-white dark:bg-[#1A1A1E]"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI to plan, break down tasks..."
          disabled={isLoading}
          className="flex-1 rounded-xl border border-[var(--border-light)] dark:border-gray-700 bg-white dark:bg-[#25252C] px-3 py-2 text-xs text-gray-900 dark:text-gray-100 outline-none transition focus:border-indigo-500 disabled:bg-gray-50 dark:disabled:bg-gray-800"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="ml-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
};
