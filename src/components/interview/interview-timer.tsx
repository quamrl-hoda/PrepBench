"use client";

import { useEffect, useState } from "react";

export function InterviewTimer({ startedAt, durationMinutes }: { startedAt: string; durationMinutes: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const elapsed = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const limit = durationMinutes * 60;
  const remaining = Math.max(0, limit - elapsed);
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  return (
    <p className="font-mono text-sm" aria-live="polite">
      {remaining === 0 ? "Time is up. You can still submit." : `${minutes}:${seconds.toString().padStart(2, "0")} left`}
    </p>
  );
}
