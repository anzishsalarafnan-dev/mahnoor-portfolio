import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const head = Playfair_Display({ subsets: ["latin"], variable: "--head" });
const body = Inter({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  title: "Mahnoor | Cyber Security, Agentic AI and ML",
  description: "Portfolio of Mahnoor Asif",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>{children}<Analytics /></body>
    </html>
  );
}
