"use client";

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="border-b border-[var(--win-dark)] bg-[var(--win-gray)] px-4 py-3 text-black">
      <h1 className="font-serif text-[28px] italic leading-none text-[var(--win-blue)]">{title}</h1>
      {subtitle && <p className="mt-1 text-[17px] opacity-80">{subtitle}</p>}
    </div>
  );
}
