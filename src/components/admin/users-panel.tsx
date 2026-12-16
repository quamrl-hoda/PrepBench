"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminFetch, goTo } from "@/lib/admin/browser";
import type { AdminRole } from "@/lib/admin/permissions";

type StaffUser = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  categorySlugs: string[];
  mustChangePassword: boolean;
  disabled: boolean;
};

const roleLabel: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  content_editor: "Content Editor",
};

export function UsersPanel({ users }: { users: StaffUser[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("content_editor");
  const [categories, setCategories] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setNotice("");
    const categorySlugs = categories
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const { response, payload, expired } = await adminFetch("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role, categorySlugs }),
    });
    setPassword("");
    setPending(false);
    if (expired) {
      goTo("/admin/login?expired=1");
      return;
    }
    if (!response.ok) {
      setError(payload?.error?.message ?? "The account was not created.");
      return;
    }
    setName("");
    setEmail("");
    setCategories("");
    setNotice("Account created. They must change this password at the next sign-in.");
    router.refresh();
  }

  async function setDisabled(user: StaffUser, disabled: boolean) {
    setError("");
    const { response, payload, expired } = await adminFetch(
      `/api/admin/users/${user.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ disabled }),
      },
    );
    if (expired) {
      goTo("/admin/login?expired=1");
      return;
    }
    if (!response.ok) {
      setError(payload?.error?.message ?? "The account was not updated.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add a staff account</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(event) => void createUser(event)}
          >
            <label className="space-y-1 text-sm">
              <span>Name</span>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>Email</span>
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>Temporary password</span>
              <Input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={12}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>Role</span>
              <select
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
                value={role}
                onChange={(event) => setRole(event.target.value as AdminRole)}
              >
                <option value="content_editor">Content Editor</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </label>
            <label className="space-y-1 text-sm sm:col-span-2">
              <span>Permitted category slugs</span>
              <Input
                value={categories}
                onChange={(event) => setCategories(event.target.value)}
                placeholder="python, sql"
              />
            </label>
            {error ? (
              <p className="text-sm text-destructive sm:col-span-2">{error}</p>
            ) : null}
            {notice ? (
              <p className="text-sm text-muted-foreground sm:col-span-2">{notice}</p>
            ) : null}
            <Button type="submit" disabled={pending} className="sm:col-span-2 sm:w-fit">
              {pending ? "Creating" : "Create account"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-muted/30">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Password</th>
              <th className="px-4 py-3 font-medium">Access</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-border/80 last:border-0">
                <td className="px-4 py-3">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">{roleLabel[user.role]}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {user.mustChangePassword ? "Change required" : "Set"}
                </td>
                <td className="px-4 py-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void setDisabled(user, !user.disabled)}
                  >
                    {user.disabled ? "Enable" : "Disable"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
