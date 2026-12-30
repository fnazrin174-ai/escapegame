import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Escape The Maze",
  description: "Collect keys, avoid traps, and escape the maze!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
