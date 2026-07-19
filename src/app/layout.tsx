import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Global Indices Dashboard",
  description: "A responsive dashboard for major global equity indices with current values and historical charts."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
