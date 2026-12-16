"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminFetch, goTo } from "@/lib/admin/browser";

export function PasswordForm({ required }: { required?: boolean }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (newPassword !== confirm) {
      setError("The new passwords do not match.");
      return;
    }
    setPending(true);
    setError("");
    const { response, payload, expired } = await adminFetch("/api/admin/password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirm("");
    if (expired) {
      goTo("/admin/login?expired=1");
      return;
    }
    if (!response.ok) {
      setPending(false);
      setError(payload?.error?.message ?? "The password was not changed.");
      return;
    }
    goTo("/admin");
  }

  async function logout() {
    await adminFetch("/api/admin/logout", { method: "POST" });
    goTo("/admin/login");
  }

  return (
    <form className="space-y-4" onSubmit={(event) => void submit(event)}>
      {required ? (
        <p className="text-sm text-muted-foreground">
          This password is temporary. Choose a new one before opening the staff area.
        </p>
      ) : null}
      <label className="block space-y-1 text-sm">
        <span>Current password</span>
        <Input
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span>New password</span>
        <Input
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          minLength={12}
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span>Confirm new password</span>
        <Input
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          required
          minLength={12}
        />
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving" : "Change password"}
        </Button>
        {required ? (
          <Button type="button" variant="outline" onClick={() => void logout()}>
            Sign out
          </Button>
        ) : null}
      </div>
    </form>
  );
}
