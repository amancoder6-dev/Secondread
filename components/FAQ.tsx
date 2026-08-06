'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Is Secondread available right now?',
      a: "We're in early access. Join the founding-user list and you'll get an invite when your batch opens — plus your first full audit free. We're onboarding in small groups so every briefing gets checked for quality.",
    },
    {
      q: 'Do you store or share my code?',
      a: 'Access is read-only through GitHub, used only to generate your briefing, and you can revoke it in one click at any time. Your code is never shared, sold, or used to audit anyone else\'s app.',
    },
    {
      q: 'Why not just paste my code into ChatGPT?',
      a: "You can paste a file. You can't paste your whole app. ChatGPT sees fragments and gives generic advice; Secondread reads your full repo structure and returns findings pinned to specific files, ranked by what they cost you.",
    },
    {
      q: 'Can I trust an AI report about AI-written code?',
      a: "You don't have to take any finding on faith. Every claim names the exact file, so you — or any developer you hire — can open it and check in minutes. If a claim can't be verified, it doesn't go in the briefing.",
    },
    {
      q: 'I barely use GitHub. Is this going to be hard?',
      a: 'If you built with Lovable, Bolt, or Replit, your code is already on GitHub. You paste one link. That\'s the whole setup, and early-access users get a two-minute walkthrough.',
    },
    {
      q: 'What if the audit finds problems I can\'t fix myself?',
      a: 'Every finding includes the exact sentence to say to a contractor, plus an effort estimate — so you can get a fair quote instead of an open-ended one. Many findings are under-an-hour fixes once someone knows where to look.',
    },
  ];

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-24 bg-surface dark:bg-[#1E2523] border-y border-[#E3E1DA] dark:border-[#2D3835] transition-colors">
      <div className="max-w-[800px] mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <h2 className="text-2xl sm:text-[30px] font-serif font-semibold text-[#1C2321] dark:text-white">
            Frequently asked questions
          </h2>
        </div>

        <div className="divide-y divide-[#E3E1DA] dark:divide-[#2D3835] border-y border-[#E3E1DA] dark:border-[#2D3835]">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="py-5">
                <button
                  onClick={() => toggle(idx)}
                  className="w-full text-left flex items-center justify-between gap-4 group cursor-pointer focus:outline-none"
                >
                  <span className="font-semibold text-lg text-[#1C2321] dark:text-white group-hover:text-[#1E6B4E] dark:group-hover:text-emerald-400 transition-colors">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#5C6663] dark:text-[#A3B2AE] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#1E6B4E] dark:text-emerald-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-[16px] text-[#5C6663] dark:text-[#A3B2AE] leading-[1.6] pr-6">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
