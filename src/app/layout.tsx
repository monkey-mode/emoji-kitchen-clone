import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Emoji Kitchen Clone | Mix Emojis Online",
    template: "%s | Emoji Kitchen Clone"
  },
  description: "Mix and mashup emojis to create fun new combinations! High-fidelity dark mode clone of Google's Emoji Kitchen, featuring real-time mixing and 100,000+ valid pairs.",
  keywords: ["emoji kitchen", "emoji mixer", "emoji mashup", "google emoji kitchen", "emoji merger", "mix emojis", "emoji combinations"],
  openGraph: {
    title: "Emoji Kitchen Clone | Mix Emojis Online",
    description: "Create unique emoji mashups with this high-fidelity dark mode clone. 100% free, no login required.",
    url: "https://emoji-kitchen-clone.vercel.app",
    siteName: "Emoji Kitchen Clone",
    images: [
      {
        url: "https://emoji-kitchen-clone.vercel.app/og-image.png", // We should confirm if we have this or need to generate it.
        width: 1200,
        height: 630,
        alt: "Emoji Kitchen Clone Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Emoji Kitchen Clone",
    description: "Mix emojis to create hilarious mashups! 🦁 + 🌶️ = ?",
    images: ["https://emoji-kitchen-clone.vercel.app/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
  }>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap" rel="stylesheet" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
