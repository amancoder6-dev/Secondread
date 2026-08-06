'use client';

import React from 'react';
import EmailCaptureForm from './EmailCaptureForm';

export default function DemoMoment() {
  return (
    <div className="mt-16 space-y-8">
      {/* Intro Heading */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-xs font-semibold tracking-wider text-[#1E6B4E] dark:text-emerald-400 uppercase">
          SAMPLE FINDING
        </span>
        <h3 className="text-xl font-serif font-semibold text-[#1C2321] dark:text-white">
          Here&apos;s a real finding, exactly the way you&apos;d read it.
        </h3>
      </div>

      {/* Two-panel Before/After Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* LEFT PANEL: Dark Code Editor */}
        <div className="bg-[#1C2321] text-[#FAFAF7] rounded-[6px] border border-[#1C2321] overflow-hidden flex flex-col font-mono text-sm">
          {/* Editor Header / Tab */}
          <div className="bg-[#2D3835] px-4 py-2.5 flex items-center justify-between border-b border-[#3D4B47] text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
              <span className="text-[#A3B2AE] ml-2 font-sans font-medium">src/pages/Dashboard.tsx</span>
            </div>
            <span className="text-[#6D7E7A] text-[11px]">TypeScript</span>
          </div>

          {/* Editor Content */}
          <div className="p-5 overflow-x-auto leading-relaxed text-[13px] sm:text-sm">
            <div className="text-[#6D7E7A] select-none text-xs mb-2">{'// Line 10-14 in Dashboard.tsx'}</div>
            <pre className="text-emerald-300">
              <code>
<span className="text-purple-400">const</span> &#123; <span className="text-blue-300">data</span>: <span className="text-amber-300">orders</span> &#125; = <span className="text-purple-400">await</span> supabase
  .<span className="text-blue-300">from</span>(<span className="text-amber-200">&apos;orders&apos;</span>)
  .<span className="text-blue-300">select</span>(<span className="text-amber-200">&apos;*&apos;</span>);
<span className="text-purple-400">const</span> <span className="text-amber-300">recent</span> = orders.<span className="text-blue-300">slice</span>(<span className="text-orange-300">0</span>, <span className="text-orange-300">10</span>);
              </code>
            </pre>
          </div>
        </div>

        {/* RIGHT PANEL: White Briefing Card with Ledger-Green Left Border */}
        <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] border-l-[3px] border-l-[#1E6B4E] rounded-[6px] p-6 text-[#1C2321] dark:text-white flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1E6B4E] dark:text-emerald-400 uppercase tracking-wide">
                FINDING #2 — Your database is doing far more work than it needs to
              </span>
            </div>

            <div className="text-xs font-mono text-[#5C6663] dark:text-[#A3B2AE] bg-[#FAFAF7] dark:bg-[#151A18] px-2.5 py-1 rounded border border-[#E3E1DA] dark:border-[#2D3835] inline-block">
              File: src/pages/Dashboard.tsx, line 12
            </div>

            <p className="text-[15px] text-[#1C2321] dark:text-[#E3E1DA] leading-relaxed">
              Every time anyone opens your dashboard, the app downloads your entire orders table — every order you&apos;ve ever taken — just to display the last 10. Today that&apos;s cheap. As orders grow, this page slows to a crawl and your database bill climbs with it.
            </p>

            <div className="bg-[#FAFAF7] dark:bg-[#151A18] p-3.5 rounded-[6px] border border-[#E3E1DA] dark:border-[#2D3835] space-y-1">
              <div className="text-xs font-semibold text-[#1C2321] dark:text-white">What to tell a contractor:</div>
              <p className="text-sm italic text-[#1C2321]/90 dark:text-[#E3E1DA]">
                &ldquo;Add a limit and sort to the orders query in Dashboard.tsx so it only fetches the 10 newest rows.&rdquo;
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E3E1DA] dark:border-[#2D3835] text-xs font-medium text-[#5C6663] dark:text-[#A3B2AE]">
            Effort: under an hour. · Cost impact: high. · Urgency: fix before your next marketing push.
          </div>
        </div>
      </div>

      {/* Email Capture directly below demo moment per placement rules */}
      <div className="pt-6 max-w-xl mx-auto text-center">
        <EmailCaptureForm source="demo_cta" buttonText="Get my free audit" compact />
      </div>
    </div>
  );
}
