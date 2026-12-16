import type { AdminMetric, AdminRow } from "@/types/content";

export const adminMetrics: AdminMetric[] = [
  {
    id: "m-users",
    label: "Active learners",
    value: "12,480",
    change: "+8.2%",
    trend: "up",
  },
  {
    id: "m-completion",
    label: "Topic completions (7d)",
    value: "38,902",
    change: "+3.1%",
    trend: "up",
  },
  {
    id: "m-support",
    label: "Open tickets",
    value: "27",
    change: "-12%",
    trend: "down",
  },
  {
    id: "m-content",
    label: "Subjects published",
    value: "46",
    change: "+2",
    trend: "neutral",
  },
];

export const adminUsers: AdminRow[] = [
  {
    id: "u1",
    name: "Alex Chen",
    status: "Active",
    role: "Student",
    lastActive: "2h ago",
  },
  {
    id: "u2",
    name: "Sam Rivera",
    status: "Active",
    role: "Student",
    lastActive: "5h ago",
  },
  {
    id: "u3",
    name: "Jordan Lee",
    status: "Invited",
    role: "Admin",
    lastActive: "—",
  },
];