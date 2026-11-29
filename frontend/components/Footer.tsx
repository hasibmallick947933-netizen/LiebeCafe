import React from "react";
import Link from "next/link";
import { Coffee, MapPin, Phone, Mail, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#E8E0D4] text-espresso-muted border-t border-espresso/10 pt-14 pb-8">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          {/* Brand */}
          <div className="space-y-3">
            <span className="text-xl font-display font-bold italic text-espresso">
              Liebe Cafe
            </span>
            <p className="text-[13px] font-body leading-relaxed text-espresso-muted">
              Crafting specialty coffee and gourmet delights. Every cup is a love letter to craftsmanship.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <h4 className="text-[13px] font-body font-semibold text-espresso uppercase tracking-wider">
              Explore
            </h4>
            <ul className="space-y-2 text-[13px] font-body">
              <li><Link href="/menu" className="hover:text-espresso transition-colors">Menu</Link></li>
              <li><Link href="/reserve" className="hover:text-espresso transition-colors">Reserve a Table</Link></li>
              <li><Link href="/gallery" className="hover:text-espresso transition-colors">Gallery</Link></li>
              <li><Link href="/admin" className="hover:text-espresso transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Hours */}
          <div className="space-y-3">
            <h4 className="text-[13px] font-body font-semibold text-espresso uppercase tracking-wider">
              Hours
            </h4>
            <div className="text-[13px] font-body space-y-1.5">
              <p>Mon–Fri: 11:00 AM – 11:00 PM</p>
              <p>Sat–Sun: 10:30 AM – 11:30 PM</p>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-[13px] font-body font-semibold text-espresso uppercase tracking-wider">
              Visit Us
            </h4>
            <div className="text-[13px] font-body space-y-2">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-gold shrink-0" />
                <span>Central Avenue, Ground Floor</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-gold shrink-0" />
                <span>+91 98300 24100</span>
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-espresso/10 pt-6 text-[12px] text-espresso-soft text-center">
          © {new Date().getFullYear()} Liebe Cafe. Handcrafted with passion.
        </div>
      </div>
    </footer>
  );
}
