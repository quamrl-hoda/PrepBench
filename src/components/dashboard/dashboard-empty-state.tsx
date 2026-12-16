import Link from "next/link";

export function DashboardEmptyState({
  title,
  href,
  action,
}: {
  title: string;
  href: string;
  action: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border p-4 text-sm">
      <p>{title}</p>
      <Link
        className="mt-2 inline-block font-medium text-primary underline-offset-4 hover:underline"
        href={href}
      >
        {action}
      </Link>
    </div>
  );
}
