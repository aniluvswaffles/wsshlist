"use client";

export function CurtainHeader() {
  return (
    <header className="relative h-[210px] md:h-[250px] overflow-hidden select-none">
      {/* back wall glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,rgba(255,79,184,0.35),transparent_60%)]" />

      {/* side curtains */}
      <div className="curtain curtain-left absolute left-0 top-0 h-full w-[22%] md:w-[18%]" />
      <div className="curtain curtain-right absolute right-0 top-0 h-full w-[22%] md:w-[18%]" />
      {/* tiebacks */}
      <div className="tassel absolute left-[16%] md:left-[13%] top-[62%] h-4 w-14 rotate-[-12deg] shadow-lg" />
      <div className="tassel absolute right-[16%] md:right-[13%] top-[62%] h-4 w-14 rotate-[12deg] shadow-lg" />

      {/* valance */}
      <div className="valance absolute left-0 right-0 top-0 h-11 shadow-[0_8px_18px_rgba(0,0,0,0.6)]" />
      <div className="bulbs absolute left-[4%] right-[4%] top-11 h-3" />

      {/* sign */}
      <div className="absolute inset-x-0 top-[58px] md:top-[66px] flex flex-col items-center text-center px-4">
        <h1 className="neon font-serif text-[48px] md:text-[76px] leading-none tracking-[0.08em] italic">
          Window Shop
        </h1>
        <p className="mt-2 holo text-[20px] md:text-[26px] tracking-[0.25em] uppercase">
          ★ est. 1999 ★ paste a link, dress the window ★
        </p>
        <p className="mt-3 pixel-shadow text-[17px] md:text-[19px] text-[var(--baby-blue)] max-w-[520px]">
          Urban Outfitters, Princess Polly, Oh Polly, Amazon, Target, Hollister &amp; basically any shop with a link.
        </p>
      </div>

      {/* floor line */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent" />
    </header>
  );
}
