"use client";

import type { ReactNode } from "react";
import { BrowserChrome } from "./BrowserChrome";
import { SparkleTrail } from "./SparkleTrail";
import { ThemeProvider } from "./ThemeProvider";

export function AppShell({ children, status }: { children: ReactNode; status?: string }) {
  return (
    <ThemeProvider>
      <SparkleTrail />
      <BrowserChrome status={status}>{children}</BrowserChrome>
    </ThemeProvider>
  );
}
