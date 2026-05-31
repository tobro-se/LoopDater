"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const PIN_LENGTH = 4;

export default function PinPage() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Focus the hidden input on mount and on any tap
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function submitPin(value: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: value }),
      });
      if (res.ok) {
        router.replace("/");
      } else {
        setError("Incorrect PIN. Try again.");
        setPin("");
        inputRef.current?.focus();
      }
    } catch {
      setError("Something went wrong. Try again.");
      setPin("");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value.replace(/\D/g, "").slice(0, PIN_LENGTH);
    setPin(value);
    setError("");
    if (value.length === PIN_LENGTH) {
      void submitPin(value);
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-4"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Hidden real input */}
      <input
        ref={inputRef}
        type="number"
        inputMode="numeric"
        pattern="[0-9]*"
        value={pin}
        onChange={handleChange}
        className="sr-only"
        aria-label="PIN entry"
        autoComplete="one-time-code"
        disabled={loading}
      />

      <div className="w-full max-w-xs text-center">
        {/* Title */}
        <h1 className="mb-1 text-3xl font-bold tracking-tight text-white">
          LoopDater
        </h1>
        <p className="mb-8 text-sm text-slate-400">Enter your PIN to continue</p>

        {/* Digit boxes */}
        <div className="mb-6 flex justify-center gap-3">
          {Array.from({ length: PIN_LENGTH }).map((_, i) => {
            const filled = i < pin.length;
            const isActive = i === pin.length && !loading;
            return (
              <div
                key={i}
                className={[
                  "flex h-16 w-14 items-center justify-center rounded-xl border text-2xl font-bold transition-all",
                  filled
                    ? "border-blue-500 bg-slate-800 text-white"
                    : isActive
                    ? "border-blue-400 bg-slate-800 text-slate-500 ring-2 ring-blue-400/30"
                    : "border-slate-700 bg-slate-800 text-slate-600",
                ].join(" ")}
              >
                {filled ? "•" : ""}
              </div>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <p className="mb-4 text-sm font-medium text-red-400">{error}</p>
        )}

        {/* Confirm button — also useful if auto-submit didn't fire */}
        <button
          onClick={() => pin.length === PIN_LENGTH && void submitPin(pin)}
          disabled={pin.length < PIN_LENGTH || loading}
          className="mt-2 w-full rounded-xl bg-blue-600 py-4 text-base font-semibold text-white transition hover:bg-blue-500 disabled:opacity-40"
        >
          {loading ? "Checking…" : "Confirm"}
        </button>

        <p className="mt-6 text-xs text-slate-600">
          Tap anywhere to focus the PIN entry
        </p>
      </div>
    </div>
  );
}
