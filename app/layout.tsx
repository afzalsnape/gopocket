import type { Metadata } from "next";
import "./styles/terminal-studio.css";
import "./globals.css";
import "./styles/cryptox.css";

export const metadata: Metadata = {
  title: "GoPocket | Trading Terminal & Market Workspace",
  description:
    "Explore GoPocket Terminal — multi-layout candlestick charts, unified watchlists and market analysis across NSE, BSE and MCX. SEBI-registered broker.",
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
