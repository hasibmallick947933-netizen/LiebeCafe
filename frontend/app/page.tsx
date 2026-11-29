"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import HeroSequence from "@/components/HeroSequence";

export default function HomePage() {
  return (
    <div className="w-full bg-[#F0EBE3]">
      <Navbar />
      <HeroSequence />
    </div>
  );
}
