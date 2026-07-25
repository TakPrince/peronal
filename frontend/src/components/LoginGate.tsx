"use client";

import { useState, useEffect } from "react";
import { KanbanBoard } from "@/components/KanbanBoard";

export const LoginGate = () => {
  const [usernameInput, setUsernameInput] = useState("Radhi");
  const [passwordInput, setPasswordInput] = useState("password");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [savedUsername, setSavedUsername] = useState("Radhi");
  const [error, setError] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const storedLoggedIn = localStorage.getItem("student_companion_logged_in") === "true";
      const storedUser = localStorage.getItem("student_companion_username");
      if (storedLoggedIn) {
        setIsLoggedIn(true);
        if (storedUser) {
          setSavedUsername(storedUser);
          setUsernameInput(storedUser);
        }
      }
    } catch {
      // Fallback
    } finally {
      setIsInitialized(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = usernameInput.trim() || "Radhi";

    if ((cleanUser.length > 0) && passwordInput === "password") {
      setIsLoggedIn(true);
      setSavedUsername(cleanUser);
      setError("");
      try {
        localStorage.setItem("student_companion_logged_in", "true");
        localStorage.setItem("student_companion_username", cleanUser);
      } catch {
        // Fallback
      }
      return;
    }

    setError("Invalid credentials. Try password 'password'.");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    try {
      localStorage.removeItem("student_companion_logged_in");
    } catch {
      // Fallback
    }
  };

  if (!isInitialized) {
    return null;
  }

  if (isLoggedIn) {
    return (
      <KanbanBoard
        username={savedUsername}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] px-6 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-light)] bg-white p-8 shadow-xl backdrop-blur-xl">
        <div className="text-center">
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            🎓 Student Companion
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-gray-900">
            Welcome to Your Study Desk
          </h1>
          <p className="mt-2 text-xs text-gray-500">
            Plan your semester, stay focused, and achieve your goals with your AI companion.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Student Name / Username
            </label>
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-semibold text-gray-900 outline-none focus:border-indigo-500"
              placeholder="e.g. Radhi"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Password
            </label>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-semibold text-gray-900 outline-none focus:border-indigo-500"
              placeholder="password"
              required
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-2.5 text-center text-xs font-semibold text-red-600 border border-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-2 w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 active:scale-95"
          >
            Enter Study Companion
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-gray-400">
          Demo login: <code className="font-mono text-gray-600">Radhi</code> / <code className="font-mono text-gray-600">password</code>
        </p>
      </div>
    </div>
  );
};
