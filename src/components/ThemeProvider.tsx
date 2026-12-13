"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_APPEARANCE, applyAppearanceToDocument, type Appearance } from "@/lib/appearance";
import { api } from "@/lib/api";

type Ctx = {
  appearance: Appearance;
  refresh: () => Promise<void>;
  setAppearanceLocal: (a: Appearance) => void;
};

const AppearanceContext = createContext<Ctx | null>(null);

export function useAppearance(): Ctx {
  const ctx = useContext(AppearanceContext);
  if (!ctx) throw new Error("useAppearance must be used within ThemeProvider");
  return ctx;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>(() => ({
    ...DEFAULT_APPEARANCE,
    colors: { ...DEFAULT_APPEARANCE.colors },
  }));

  const apply = useCallback((a: Appearance) => {
    setAppearance(a);
    applyAppearanceToDocument(a);
  }, []);

  const refresh = useCallback(async () => {
    const res = await api<{ appearance: Appearance }>("/api/appearance");
    apply(res.appearance);
  }, [apply]);

  useEffect(() => {
    let cancelled = false;
    api<{ appearance: Appearance }>("/api/appearance")
      .then((res) => {
        if (cancelled) return;
        apply(res.appearance);
      })
      .catch(() => {
        if (!cancelled) applyAppearanceToDocument(DEFAULT_APPEARANCE);
      });
    return () => {
      cancelled = true;
    };
  }, [apply]);

  const value = useMemo(
    () => ({
      appearance,
      refresh,
      setAppearanceLocal: apply,
    }),
    [appearance, refresh, apply],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}