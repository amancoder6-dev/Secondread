'use client';

import React from 'react';
import { AlertCircle, FileQuestion, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function Problem() {
  const pains = [
    {
      icon: AlertCircle,
      text: 'The hosting bill doubled last month and nobody in the company can explain why.',
    },
    {
      icon: FileQuestion,
      text: 'A freelancer quoted thousands to "clean up the database" — and you have no way to know if that\'s real.',
    },
    {
      icon: AlertTriangle,
      text: 'Every new feature you ask the AI for feels like it might break something you can\'t see.',
    },
    {
      icon: ShieldAlert,
      text: 'You run a profitable business on code you couldn\'t explain to an investor for five minutes.',
    },
  ];

  return (
    <section className="py-24 bg-surface dark:bg-[#1E2523] border-y border-[#E3E1DA] dark:border-[#2D3835] transition-colors">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12">
          <h2 className="text-2xl sm:text-[30px] font-serif font-semibold text-[#1C2321] dark:text-white leading-[1.2]">
            You own the code. You can&apos;t read it.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {pains.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div key={idx} className="flex items-start gap-4">
                <div className="p-2.5 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] shrink-0 text-[#1C2321] dark:text-white">
                  <IconComponent className="w-5 h-5 stroke-[1.75]" />
                </div>
                <p className="text-[17px] text-[#1C2321] dark:text-[#E3E1DA] leading-[1.6]">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
