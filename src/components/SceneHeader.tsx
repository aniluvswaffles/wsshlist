"use client";

import { useAppearance } from "./ThemeProvider";
import { AolHeader } from "./AolHeader";

export function SceneHeader() {
  const { appearance } = useAppearance();
  switch (appearance.display) {
    case "bakery":
      return (
        <header className="scene-header bakery-welcome select-none px-4 py-5 text-center">
          <p className="text-[13px] tracking-[0.4em] uppercase text-[var(--welcome-text)]">welcome in</p>
          <h2 className="font-[family-name:var(--font-script)] text-[56px] leading-none text-[var(--welcome-text)]">
            today&apos;s window
          </h2>
          <p className="mt-2 text-[18px] text-[var(--welcome-text)]">paste a link · we&apos;ll box it pretty</p>
        </header>
      );
    case "museum":
      return (
        <header className="scene-header library-welcome select-none px-5 py-6 text-center">
          <p className="text-[12px] tracking-[0.45em] uppercase text-[var(--accent2)]">gallery one</p>
          <h2 className="font-serif text-[36px] italic text-[var(--gold)]">Museum of Wsshlist</h2>
          <p className="mt-1 font-serif text-[17px] text-[var(--accent2)]">Accession a piece by pasting its link</p>
        </header>
      );
    case "alt":
      return (
        <header className="scene-header vinyl-welcome select-none px-4 py-5">
          <p className="text-[12px] tracking-[0.35em] uppercase text-[var(--accent2)]">listening copy</p>
          <h2 className="font-[family-name:var(--font-condensed)] text-[42px] font-bold uppercase leading-none text-[var(--hot-pink)]">
            Wsshlist Records
          </h2>
          <p className="mt-2 text-[16px] text-[var(--accent2)]">drop a product URL in the bin</p>
        </header>
      );
    case "minimal":
      return (
        <header className="scene-header px-6 py-6 text-center">
          <h2 className="text-[32px] font-medium text-[var(--welcome-text)]">Wsshlist Boutique</h2>
          <p className="mt-1 text-[16px] text-[var(--welcome-text)] opacity-70">paste a product link to add it</p>
        </header>
      );
    case "cards":
      return (
        <header className="scene-header cards-welcome select-none px-4 py-5 text-center">
          <p className="text-[12px] tracking-[0.4em] uppercase text-[var(--accent2)]">today&apos;s singles</p>
          <h2 className="font-[family-name:var(--font-condensed)] text-[36px] font-bold uppercase text-[var(--gold)]">
            Wsshlist Cards
          </h2>
          <p className="mt-2 text-[16px] text-[var(--accent2)]">paste a link · we&apos;ll sleeve it</p>
        </header>
      );
    case "garage":
      return (
        <header className="scene-header garage-welcome select-none px-4 py-5">
          <p className="text-[12px] tracking-[0.35em] uppercase text-[var(--accent2)]">open bay</p>
          <h2 className="font-[family-name:var(--font-condensed)] text-[34px] font-bold uppercase tracking-[0.08em] text-[var(--welcome-text)]">
            Wsshlist Garage
          </h2>
          <p className="mt-2 text-[16px] text-[var(--accent)]">pin a link on the board</p>
        </header>
      );
    default:
      return <AolHeader />;
  }
}
