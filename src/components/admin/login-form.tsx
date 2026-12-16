"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { goTo } from "@/lib/admin/browser";

export function LoginForm({ expired }: { expired: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const payload = (await response.json().catch(() => null)) as {
      ok?: boolean;
      data?: { admin?: { mustChangePassword?: boolean } };
      error?: { message?: string };
    } | null;
    setPassword("");
    if (!response.ok || !payload?.ok) {
      setPending(false);
      setError(payload?.error?.message ?? "Sign-in did not finish.");
      return;
    }
    goTo(payload.data?.admin?.mustChangePassword ? "/admin/login?change=1" : "/admin");
  }

  return (
    <form className="space-y-4" onSubmit={(event) => void submit(event)}>
      {expired ? (
        <p className="text-sm text-muted-foreground">
          Your session ended. Sign in again.
        </p>
      ) : null}
      <label className="block space-y-1 text-sm">
        <span>Email</span>
        <Input
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span>Password</span>
        <Input
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
