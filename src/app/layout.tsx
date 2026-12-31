import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import NavigationBar from "@/components/shared/NavigationBar";
import StoreProvider from "./provider";
import { Toaster } from "@/components/ui/toaster";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "PTC",
  description: "Share how you care for your pets, and get tips and stories from others.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} bg-background pb-16 font-sans text-paragraph antialiased sm:pb-0`}
      >
        <StoreProvider>
          <NavigationBar />
          {children}
        </StoreProvider>
        <Toaster/>
      </body>
    </html>
  );
}
