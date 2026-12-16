import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { adminMetrics, adminUsers } from "@/data/mock/admin";

export const metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageHeader
        eyebrow="Operations"
        title="Admin dashboard"
        description="Preview of learner analytics and content operations—mock data only."
      />
      <Container className="grid gap-10 py-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden h-fit rounded-xl border border-border bg-muted/20 p-4 lg:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Console
          </p>
          <nav className="mt-3 space-y-1 text-sm">
            {["Overview", "Learners", "Content", "Support"].map((item, i) => (
              <button
                key={item}
                type="button"
                className={
                  i === 0
                    ? "w-full rounded-lg bg-primary/10 px-3 py-2 text-left font-medium text-primary"
                    : "w-full rounded-lg px-3 py-2 text-left text-muted-foreground hover:bg-muted"
                }
              >
                {item}
              </button>
            ))}
          </nav>
        </aside>
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {adminMetrics.map((m) => (
              <StatCard
                key={m.id}
                label={m.label}
                value={m.value}
                hint={`${m.change} vs last period`}
              />
            ))}
          </div>
          <section className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Last active</th>
                </tr>
              </thead>
              <tbody>
                {adminUsers.map((row) => (
                  <tr key={row.id} className="border-b border-border/80 last:border-0">
                    <td className="px-4 py-3">{row.name}</td>
                    <td className="px-4 py-3">{row.status}</td>
                    <td className="px-4 py-3">{row.role}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.lastActive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </Container>
    </main>
  );
}