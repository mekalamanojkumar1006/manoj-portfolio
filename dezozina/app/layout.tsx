import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Documented fallback while ZT Bros Oskon 90s .otf files are not supplied locally.
const oskon = Instrument_Serif({
  variable: "--font-oskon",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Dezo-zina — Helping Designers Build in Public",
  description:
    "Dezo-zina helps designers build in public. Consistency, showing up daily, and building trust — one day at a time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${oskon.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
