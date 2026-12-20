import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Revved Up Kids Information Assistant",
  description:
    "Try the Revved Up Kids chatbot and learn how to install its WordPress widget.",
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
