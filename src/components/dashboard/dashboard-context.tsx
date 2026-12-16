"use client";

import { createContext, useContext } from "react";

import { useDashboardModel, type DashboardModel } from "@/hooks/use-dashboard";
import type { DashboardCatalog } from "@/lib/dashboard/catalog";

const DashboardContext = createContext<DashboardModel | null>(null);

export function DashboardProvider({
  catalog,
  children,
}: {
  catalog: DashboardCatalog;
  children: React.ReactNode;
}) {
  const model = useDashboardModel(catalog);
  return (
    <DashboardContext.Provider value={model}>{children}</DashboardContext.Provider>
  );
}

export function useDashboard() {
  const model = useContext(DashboardContext);
  if (!model)
    throw new Error("Dashboard sections must render inside the dashboard layout.");
  return model;
}
