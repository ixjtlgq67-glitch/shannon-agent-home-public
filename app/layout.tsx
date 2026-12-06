import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Fraunces, Newsreader, Outfit } from "next/font/google";
import { AskShannon } from "@/components/ask-shannon";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader" });

export const metadata: Metadata = {
  title: "Shannon — conclusions you chose, with the exact words",
  description: "Save a page, get AI suggestions that quote it exactly, and keep only the conclusions you accept.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${fraunces.variable} ${newsreader.variable} antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-card focus:px-4 focus:py-3"
        >
          Skip to content
        </a>
        {children}
        <AskShannon variant="float" />
      </body>
    </html>
  );
}
