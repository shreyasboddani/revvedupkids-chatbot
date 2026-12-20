import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Revved Up Kids Information Assistant",
  description:
    "Find Revved Up Kids safety programs, public events, and group training information.",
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
