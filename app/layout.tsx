import type { Metadata } from "next";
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
  title: "Real Estate Flashcards",
  description:
    "Study and master real-estate vocabulary with adaptive flashcards and quizzes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-stone-950">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-stone-950 text-stone-100 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
