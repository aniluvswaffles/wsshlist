"use client";

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="chrome-bar px-4 py-3">
      <h1 className="page-heading text-[28px] leading-none">{title}</h1>
      {subtitle && <p className="mt-1 text-[17px] opacity-80">{subtitle}</p>}
    </div>
  );
}
