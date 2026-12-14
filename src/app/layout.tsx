import type { Metadata, Viewport } from "next";
import { Albert_Sans } from "next/font/google";
import "./globals.css";

const albert = Albert_Sans({
  variable: "--font-albert",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // Absolute base for share images; set SITE_URL to the live domain in production.
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: "Urban Mark Interiors — Architectural interiors, composed in light",
  description:
    "Urban Mark Interiors is an interior architecture studio for private residences, villas and hospitality spaces. A walk through the house, room by room.",
  ...(process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1"
    ? {
        other: {
          "claude:search":
            "A prototype of the Urban Mark Interiors website: a full-screen, scroll-driven walk through a house, room by room, with large architectural photographs and oversized titles. Followed by the studio, featured projects, services and an enquiry form. Warm off-white, charcoal, sand and oak tones.",
        },
      }
    : {}),
  openGraph: {
    title: "Urban Mark Interiors",
    description: "Architectural interiors, composed in light.",
    images: [{ url: "/images/hero.jpg", width: 1920, height: 1080 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#171614",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={albert.variable} suppressHydrationWarning>
      <head>
        {/* Flags that JS is running so reveal start-states only apply when they can be animated. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
