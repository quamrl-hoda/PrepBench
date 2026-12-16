import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/components/admin/login-form";
import { PasswordForm } from "@/components/admin/password-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SESSION_COOKIE } from "@/lib/admin/http";
import { readActor } from "@/services/admin-auth";

export const metadata = { title: "Admin sign-in" };

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string; change?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="px-6 py-16 text-sm text-muted-foreground">
          Opening staff sign-in…
        </p>
      }
    >
      <LoginScreen searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginScreen({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string; change?: string }>;
}) {
  const params = await searchParams;
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  const admin = await readActor(token);
  if (admin && !admin.mustChangePassword) redirect("/admin");
  const changing = Boolean(admin?.mustChangePassword);
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>
            {changing ? "Change temporary password" : "Staff sign-in"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {changing ? (
            <PasswordForm required />
          ) : (
            <LoginForm expired={params.expired === "1" || params.change === "1"} />
          )}
          <p className="mt-4 text-sm text-muted-foreground">
            Students stay on the public site. This sign-in is only for staff, and there
            is no public registration.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
