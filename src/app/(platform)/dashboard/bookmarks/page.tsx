import { BookmarkList } from "@/components/dashboard/bookmark-list";

export const metadata = { title: "Bookmarks" };

export default function BookmarksDashboardPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-semibold">Bookmarks</h1>
      <BookmarkList />
    </div>
  );
}
