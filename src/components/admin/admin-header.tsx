"use client";

import { useState } from "react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { adminFetch, goTo } from "@/lib/admin/browser";
import type { AdminRole } from "@/lib/admin/permissions";

const roleLabel: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  content_editor: "Content Editor",
};

export function AdminHeader({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: AdminRole;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setPending(true);
    setError("");
    const { response, expired } = await adminFetch("/api/admin/logout", {
      method: "POST",
    });
    if (expired) {
      goTo("/admin/login?expired=1");
      return;
    }
    if (response.ok) {
      goTo("/admin/login");
      return;
    }
    setPending(false);
    setError("Sign-out did not finish. Try again.");
  }

  return (
    <header className="border-b border-border">
      <Container className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div>
          <p className="text-sm font-medium">
            {name}
            {roleLabel[role].toLowerCase() === name.trim().toLowerCase() ? null : (
              <span className="text-muted-foreground"> · {roleLabel[role]}</span>
            )}
          </p>
          <p className="text-xs text-muted-foreground">{email}</p>
        </div>
        <div className="flex items-center gap-3">
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => void logout()}
          >
            {pending ? "Signing out" : "Sign out"}
          </Button>
        </div>
      </Container>
    </header>
  );
}
