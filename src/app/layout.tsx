import type { Metadata } from "next";
import { VT323, Playfair_Display, Great_Vibes, Oswald } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const pixel = VT323({
  variable: "--font-pixel",
  weight: "400",
  subsets: ["latin"],
});

const serif = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const script = Great_Vibes({
  variable: "--font-script",
  weight: "400",
  subsets: ["latin"],
});

const condensed = Oswald({
  variable: "--font-condensed",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "wsshlist",
  description: "Paste a link. Dress the window. Your whole wishlist in one place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-display="window" className={`${pixel.variable} ${serif.variable} ${script.variable} ${condensed.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
