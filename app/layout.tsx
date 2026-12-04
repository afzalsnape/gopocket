import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GoPocket | Open Demat Account & Trading Workspace",
  description:
    "Explore GoPocket — trade stocks, F&O, mutual funds, commodities and IPOs in one focused workspace. SEBI-registered broker (NSE, BSE, MCX).",
  metadataBase: new URL("https://www.gopocket.in"),
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png"
  },
  openGraph: {
    title: "GoPocket | The Smartest Way to Trade & Invest",
    description:
      "Explore the GoPocket trading workspace, market charts, watchlists and essential tools across NSE, BSE and MCX.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
