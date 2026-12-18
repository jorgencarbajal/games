import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://games.jorgecarbajal.dev"),
  title: {
    default: "Games · Jorge Carbajal",
    template: "%s · Games · Jorge Carbajal",
  },
  description: "Puzzles and games worth sharing, playable in the browser.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="border-b border-border">
          <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 text-sm">
            <Link href="/" className="font-semibold hover:text-accent">
              Games
            </Link>
            <a href="https://jorgecarbajal.dev" className="text-muted hover:text-accent">
              jorgecarbajal.dev
            </a>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
