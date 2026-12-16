import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { mockUser } from "@/data/mock/user";

export const metadata = { title: "Profile" };

export default function ProfilePage() {
  const initials = mockUser.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <main className="flex flex-1 flex-col">
      <PageHeader eyebrow="Account" title="Profile" description={mockUser.joinedLabel} />
      <Container className="space-y-8 py-10">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Avatar className="size-20 text-lg">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-xl font-semibold">{mockUser.name}</p>
            <p className="text-muted-foreground">{mockUser.email}</p>
            <p className="mt-1 text-sm text-muted-foreground">{mockUser.headline}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Streak" value={`${mockUser.streakDays} days`} />
          <StatCard label="Notes" value="3" />
          <StatCard label="Bookmarks" value="3" />
        </div>
      </Container>
    </main>
  );
}