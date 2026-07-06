import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Support Triage Command Center",
  description:
    "A portfolio support ticket triage dashboard connected to an n8n Gemini workflow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
