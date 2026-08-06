'use client';

import React from 'react';
import EmailCaptureForm from './EmailCaptureForm';
import HeroVisual from './HeroVisual';

export default function Hero() {
  return (
    <section className="py-16 md:py-24 bg-[#FAFAF7] dark:bg-[#151A18] transition-colors overflow-hidden">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Copy & Email Form */}
          <div className="lg:col-span-7 space-y-6 animate-entrance">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFFFFF] dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-xs font-semibold text-[#1E6B4E] dark:text-emerald-400 tracking-tight">
              <span>Plain-English Repo Audits for Founders</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-[44px] font-serif font-semibold text-[#1C2321] dark:text-white leading-[1.15] tracking-tight">
              Know exactly what your AI-built app is costing you
            </h1>

            <p className="text-lg text-[#5C6663] dark:text-[#A3B2AE] leading-[1.6] max-w-xl">
              Secondread reads your Lovable, Bolt, or Replit codebase and hands you a plain-English briefing you can act on today.
            </p>

            {/* Email Capture Form */}
            <div className="pt-2">
              <EmailCaptureForm source="hero_cta" buttonText="Get my free audit" />
            </div>

            {/* Credibility Line */}
            <p className="text-[14px] text-[#5C6663] dark:text-[#A3B2AE] pt-1 leading-[1.5] max-w-lg border-t border-[#E3E1DA]/60 dark:border-[#2D3835]">
              Freelancers quote thousands to explain code you already own — and the report still comes back in a language you can&apos;t read.
            </p>
          </div>

          {/* Right Column: Hero Visual */}
          <div className="lg:col-span-5 animate-entrance" style={{ animationDelay: '60ms' }}>
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
