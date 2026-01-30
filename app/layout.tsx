import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crawler Explorer",
  description: "A simplified web crawler demo for students.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-sand">{children}</body>
    </html>
  );
}
