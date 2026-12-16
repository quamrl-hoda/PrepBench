import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PasswordForm } from "@/components/admin/password-form";

type SecuritySettings = {
  sessionHours: number;
  loginAttemptLimit: number;
  lockoutMinutes: number;
  cookieHttpOnly: boolean;
  cookieSameSite: string;
  cookieSecureInProduction: boolean;
  passwordMinimumLength: number;
  recentEvents: { action: string; createdAt: string }[];
};

export function SettingsPanel({ settings }: { settings: SecuritySettings }) {
  const rows = [
    ["Session length", `${settings.sessionHours} hours`],
    [
      "Failed sign-in lock",
      `${settings.loginAttemptLimit} attempts, then ${settings.lockoutMinutes} minutes`,
    ],
    ["Session cookie", "HTTP-only"],
    ["SameSite", settings.cookieSameSite],
    ["Secure cookies", settings.cookieSecureInProduction ? "On in production" : "Off"],
    ["Password length", `At least ${settings.passwordMinimumLength} characters`],
  ];
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-4 text-sm"
            >
              <span className="text-muted-foreground">{label}</span>
              <span className="text-right font-medium">{value}</span>
            </div>
          ))}
          <p className="text-sm text-muted-foreground">
            Environment secrets are not shown on this page.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Your password</CardTitle>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Recent staff actions</CardTitle>
        </CardHeader>
        <CardContent>
          {settings.recentEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No staff actions have been recorded.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {settings.recentEvents.map((event, index) => (
                <li
                  key={`${event.action}-${event.createdAt}-${index}`}
                  className="flex justify-between gap-4"
                >
                  <span>{event.action.replaceAll("_", " ")}</span>
                  <time className="text-muted-foreground">
                    {new Date(event.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
