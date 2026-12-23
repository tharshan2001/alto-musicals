import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "Alto Musicals, Jaffna", template: "%s · Alto Musicals" },
  description: "Guitars, keyboards, violins and veena at Alto Musicals, 183 1st Cross Street, Jaffna.",
};

export const dynamic = "force-dynamic"; // every page reads the database, so admin edits show at once

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
