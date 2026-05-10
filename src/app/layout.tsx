import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Traveloop — Plan Smarter Trips",
  description: "Plan smarter trips with itinerary intelligence, budget control, and collaborative travel workflows.",
  keywords: ["travel planner", "itinerary", "budget tracker", "trip planning", "travel health score"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} min-h-screen bg-background antialiased`}>{children}</body>
    </html>
  );
}
