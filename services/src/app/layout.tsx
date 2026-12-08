import type { Metadata } from "next";
import { Gloria_Hallelujah } from "next/font/google";
import "./globals.css";

const gloria = Gloria_Hallelujah({
  variable: "--font-gloria",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Services — Turning heads and conquering hearts",
  description:
    "We are transforming your vision into a stunning reality with a seamless, strategic, and collaborative design process.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${gloria.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
