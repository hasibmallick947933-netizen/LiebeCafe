import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Liebe Cafe | Artisanal Specialty Coffee & Gourmet Eatery",
  description:
    "Experience specialty single-origin coffee, handcrafted pour-overs, and gourmet delights at Liebe Cafe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#F0EBE3] text-[#1A1A1A] min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
