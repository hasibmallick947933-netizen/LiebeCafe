"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coffee, Menu, X } from "lucide-react";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { name: "Home", href: "/" },
    { name: "Menu", href: "/menu" },
    { name: "Reserve", href: "/reserve" },
    { name: "Gallery", href: "/gallery" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 lg:px-14 py-3.5 sm:py-5 pointer-events-none">
      <nav className="flex items-center justify-between max-w-[1600px] mx-auto pointer-events-auto">
        {/* Minimal Liebe Cafe Logo */}
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1A1A1A] text-[#F0EBE3] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Coffee className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[17px] sm:text-[19px] font-display font-bold italic tracking-tight text-[#1A1A1A]">
              Liebe
            </span>
            <span className="text-[13px] sm:text-[15px] font-display font-bold italic tracking-tight text-[#3D2B1F] -mt-1">
              Cafe
            </span>
          </div>
        </Link>

        {/* Center Minimal Links */}
        <div className="hidden md:flex items-center gap-8 px-6 py-2 rounded-full bg-[#F5EFE6]/75 backdrop-blur-md border border-[#1A1A1A]/10 shadow-sm">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-[13px] font-body font-medium transition-colors tracking-wide ${
                  active
                    ? "text-[#1A1A1A] font-semibold underline underline-offset-4 decoration-[#3D2B1F]"
                    : "text-[#5C554E] hover:text-[#1A1A1A]"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Right Primary Button + Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/reserve"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-[11px] sm:text-[12px] font-body font-semibold tracking-wide text-[#F5EFE6] bg-[#1A1A1A] hover:bg-[#3D2B1F] shadow-sm transition-all"
          >
            <span>Book Table</span>
            <span className="text-[#D4B882] font-mono text-[10px] sm:text-[11px]">₹100</span>
          </Link>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-full bg-[#F5EFE6]/85 backdrop-blur-md border border-[#1A1A1A]/15 text-[#1A1A1A]"
          >
            {mobileOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden mt-3 p-5 rounded-2xl bg-[#F5EFE6]/95 backdrop-blur-xl border border-[#1A1A1A]/15 shadow-xl pointer-events-auto flex flex-col gap-3">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="text-[14px] font-body font-medium text-[#1A1A1A] py-2 border-b border-[#1A1A1A]/10"
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/reserve"
            onClick={() => setMobileOpen(false)}
            className="mt-1 py-3 rounded-full text-center text-[13px] font-body font-semibold bg-[#1A1A1A] text-[#F5EFE6]"
          >
            Book Table (₹100 Deposit)
          </Link>
        </div>
      )}
    </header>
  );
}
