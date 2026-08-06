'use client';

import React from 'react';
import { ShieldCheck, AlertCircle, TrendingUp, CheckCircle2 } from 'lucide-react';

export default function HeroVisual() {
  return (
    <div className="relative w-full aspect-video sm:aspect-[16/10] bg-[#F5F4EF] dark:bg-[#1A201E] rounded-[8px] border border-[#E3E1DA] dark:border-[#2D3835] p-4 sm:p-6 overflow-hidden select-none flex flex-col justify-between transition-colors">
      {/* Desk surface gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#FAFAF7] via-[#F3F2EA] to-[#EAE8DD] dark:from-[#1E2523] dark:via-[#1A201E] dark:to-[#121615] opacity-90" />

      {/* Desk Ambient Scene Wrapper */}
      <div className="relative z-10 grid grid-cols-12 gap-3 sm:gap-4 h-full items-center">
        {/* Open Laptop on Desk (7 cols) */}
        <div className="col-span-7 bg-[#1C2321] rounded-[6px] p-2.5 sm:p-3.5 shadow-sm border border-[#1C2321] flex flex-col justify-between h-[92%]">
          {/* Laptop Screen Top Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-[#2D3835]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
            </div>
            <span className="text-[10px] font-mono text-[#8C9895]">app.acme-lovable.io/dashboard</span>
            <span className="text-[10px] text-[#1E6B4E] font-medium bg-[#1E6B4E]/20 px-1.5 py-0.5 rounded">Live</span>
          </div>

          {/* App Dashboard UI on Laptop */}
          <div className="flex-1 bg-[#232D2A] mt-2 rounded-[4px] p-2.5 sm:p-3 flex flex-col justify-between gap-2 text-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] text-[#8C9895] font-medium uppercase tracking-wider">Monthly Revenue</div>
                <div className="text-sm sm:text-base font-bold text-white">$18,420 <span className="text-[10px] text-emerald-400 font-normal">+24%</span></div>
              </div>
              <div className="p-1.5 bg-[#1C2321] rounded text-[#1E6B4E]">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Simulated spike chart */}
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] text-[#8C9895]">
                <span>Database Query Load</span>
                <span className="text-amber-400 font-medium">12.8k calls / hr</span>
              </div>
              <div className="h-8 w-full bg-[#1C2321] rounded flex items-end px-1 gap-1 pt-1">
                <div className="w-1/6 h-[30%] bg-emerald-500/50 rounded-t" />
                <div className="w-1/6 h-[40%] bg-emerald-500/50 rounded-t" />
                <div className="w-1/6 h-[35%] bg-emerald-500/50 rounded-t" />
                <div className="w-1/6 h-[90%] bg-amber-500 rounded-t" />
                <div className="w-1/6 h-[100%] bg-red-500 rounded-t" />
                <div className="w-1/6 h-[85%] bg-amber-500 rounded-t" />
              </div>
            </div>
          </div>
        </div>

        {/* Crisp Printed One-Page Briefing beside Laptop (5 cols) */}
        <div className="col-span-5 bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] p-3 sm:p-4 h-[96%] flex flex-col justify-between shadow-sm relative rotate-1 transform hover:rotate-0 transition-transform">
          {/* Document Header */}
          <div>
            <div className="flex items-center justify-between border-b border-[#E3E1DA] dark:border-[#2D3835] pb-2 mb-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1E6B4E] dark:text-emerald-400" />
                <span className="text-[11px] font-serif font-semibold text-[#1C2321] dark:text-white">SECONDREAD BRIEFING</span>
              </div>
              <span className="text-[9px] text-[#5C6663] dark:text-[#A3B2AE] font-mono">1 REPO</span>
            </div>

            {/* Audit Findings List on Paper */}
            <div className="space-y-2 text-[10px] text-[#1C2321] dark:text-[#E3E1DA]">
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-[#1E6B4E] dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#1C2321] dark:text-white">No exposed auth tokens</span>
                  <div className="text-[9px] text-[#5C6663] dark:text-[#A3B2AE]">.env variables secured</div>
                </div>
              </div>

              {/* Highlight Stroke Finding */}
              <div className="relative p-1.5 rounded bg-[#1E6B4E]/10 dark:bg-emerald-950/60 border-l-2 border-[#1E6B4E]">
                <div className="flex items-center gap-1 text-[#1E6B4E] dark:text-emerald-400 font-semibold text-[10px]">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>FINDING #1 — Money Drain</span>
                </div>
                <p className="text-[9px] text-[#1C2321] dark:text-[#E3E1DA] mt-0.5 leading-snug">
                  Unbounded <code className="bg-white/80 dark:bg-[#151A18] px-1 py-0.2 rounded font-mono text-[8px]">select(&apos;*&apos;)</code> in <span className="font-mono text-[#1E6B4E] dark:text-emerald-400 font-semibold">Dashboard.tsx:12</span> inflating DB bill.
                </p>
              </div>
            </div>
          </div>

          {/* Minimalist Pen resting across bottom of paper */}
          <div className="relative pt-2 mt-1 border-t border-[#F0EFE9] dark:border-[#2D3835] flex items-center justify-between">
            <span className="text-[8px] text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider font-semibold">Contractor Ready</span>
            {/* Ink Pen illustration */}
            <div className="w-12 h-1 bg-gradient-to-r from-[#1C2321] via-[#5C6663] to-[#1C2321] dark:from-white dark:via-[#A3B2AE] dark:to-white rounded-full transform -rotate-12 shadow-xs" />
          </div>
        </div>
      </div>

      {/* Daylight shadow effect */}
      <div className="absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
    </div>
  );
}
