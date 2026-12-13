"use client";

/** AOL-era welcome banner — light channel chrome, no curtains. */
export function AolHeader() {
  return (
    <header className="border-b-2 border-[var(--win-dark)] bg-[var(--win-gray)] select-none">
      <div className="bevel-out m-2 md:m-3 overflow-hidden">
        <div className="win-titlebar px-3 py-1 text-[16px] font-bold tracking-wide">
          Welcome!
        </div>
        <div className="bg-gradient-to-b from-white via-[#e8f0ff] to-[#c5d8f7] px-4 py-5 md:px-8 md:py-6 text-center">
          <p className="text-[15px] md:text-[17px] tracking-[0.35em] uppercase text-[var(--welcome-text)]">
            Welcome to
          </p>
          <h1 className="aol-logo font-serif text-[52px] md:text-[80px] leading-none italic tracking-[0.04em]">
            wsshlist@mail
          </h1>
          <p className="mt-2 text-[18px] md:text-[22px] text-[var(--welcome-text)]">
            ★ paste a product link · dress your window ★
          </p>
          <div className="mt-3 inline-flex items-center gap-2 bevel-in bg-white px-3 py-1 text-[16px] text-black">
            <span className="inline-block h-3 w-3 rounded-sm bg-[#ff4fb8]" />
            <span className="inline-block h-3 w-3 rounded-sm bg-[#8fd3ff]" />
            <span className="inline-block h-3 w-3 rounded-sm bg-[#c6ff5c]" />
            <span>Keywords: wishlist · window · shopping</span>
          </div>
        </div>
      </div>
    </header>
  );
}
