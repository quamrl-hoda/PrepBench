import type { LucideIcon } from "lucide-react";
import {
  Bookmark,
  BookOpen,
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  NotebookPen,
  Route,
  Search,
  Shield,
  User,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const primaryNav: NavItem[] = [
  { href: "/explore", label: "Explore", icon: Search },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/practice", label: "Practice", icon: BookOpen },
  { href: "/interview", label: "Interview", icon: MessageSquare },
  { href: "/roadmaps", label: "Roadmaps", icon: Route },
];

export const accountNav: NavItem[] = [
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/profile", label: "Profile", icon: User },
];

export const adminNav: NavItem = {
  href: "/admin",
  label: "Admin",
  icon: Shield,
};

export const footerColumns = [
  {
    title: "Learn",
    links: [
      { href: "/explore", label: "Explore subjects" },
      { href: "/categories", label: "Categories" },
      { href: "/dashboard", label: "Student dashboard" },
    ],
  },
  {
    title: "Prepare",
    links: [
      { href: "/practice", label: "Practice" },
      { href: "/interview", label: "Interview prep" },
      { href: "/roadmaps", label: "Career roadmaps" },
    ],
  },
  {
    title: "Your space",
    links: [
      { href: "/notes", label: "Notes" },
      { href: "/bookmarks", label: "Bookmarks" },
      { href: "/profile", label: "Profile" },
    ],
  },
] as const;