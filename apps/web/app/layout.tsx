import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClientProvider } from "./ConvexClientProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "FleetChat - Verified Trucking Communication",
  description:
    "Secure messaging platform for trucking companies, brokers, drivers, and shippers. Verified network only.",
  keywords: [
    "trucking",
    "logistics",
    "messaging",
    "fleet management",
    "CDL",
    "freight",
  ],
  authors: [{ name: "FleetChat" }],
  openGraph: {
    title: "FleetChat - Verified Trucking Communication",
    description: "Secure messaging for the trucking industry",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body
          className={`${inter.variable} font-sans bg-dark-900 text-dark-50 antialiased`}
        >
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}

