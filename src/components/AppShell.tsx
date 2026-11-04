"use client";

import type { ReactNode } from "react";
import { BrowserChrome } from "./BrowserChrome";
import { SparkleTrail } from "./SparkleTrail";

export function AppShell({ children, status }: { children: ReactNode; status?: string }) {
  return (
    <>
      <SparkleTrail />
      <BrowserChrome status={status}>{children}</BrowserChrome>
    </>
  );
}
