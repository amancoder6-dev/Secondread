'use client';

import React from 'react';
import {
  DollarSign,
  Gauge,
  ClipboardCheck,
  FileCheck,
  MessageSquare,
  Lock,
} from 'lucide-react';

export default function Benefits() {
  const benefits = [
    {
      title: 'Find the money leaks',
      desc: 'See which services and queries are quietly inflating your infrastructure bill.',
      icon: DollarSign,
    },
    {
      title: 'See the ceiling before you hit it',
      desc: 'Know what breaks at your next traffic milestone, before your users find out.',
      icon: Gauge,
    },
    {
      title: 'Direct contractors with confidence',
      desc: "Forward a one-page brief with file names, so you're quoting the work — not guessing at it.",
      icon: ClipboardCheck,
    },
    {
      title: 'Every claim names a file',
      desc: 'No vague warnings. Each finding points to the exact file any developer can open and verify.',
      icon: FileCheck,
    },
    {
      title: 'Written for board meetings',
      desc: 'Explain your own app to investors and buyers without borrowing an engineer.',
      icon: MessageSquare,
    },
    {
      title: 'Read-only, always',
      desc: 'Secondread never changes your code and you can revoke access anytime.',
      icon: Lock,
    },
  ];

  return (
    <section className="py-24 bg-surface dark:bg-[#1E2523] border-y border-[#E3E1DA] dark:border-[#2D3835] transition-colors">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {benefits.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] p-6 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-[6px] bg-[#FAFAF7] dark:bg-[#252D2B] border border-[#E3E1DA] dark:border-[#3D4B47] flex items-center justify-center text-[#1C2321] dark:text-white">
                    <IconComp className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1C2321] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-[15px] text-[#5C6663] dark:text-[#A3B2AE] leading-[1.6]">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
