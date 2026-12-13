"use client";

import type { ReactNode } from "react";
import { AppChrome } from "./AppChrome";
import { SparkleTrail } from "./SparkleTrail";
import { ThemeProvider } from "./ThemeProvider";

export function AppShell({ children, status }: { children: ReactNode; status?: string }) {
  return (
    <ThemeProvider>
      <SparkleTrail />
      <AppChrome status={status}>{children}</AppChrome>
    </ThemeProvider>
  );
}
