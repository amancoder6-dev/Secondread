'use client';

import React from 'react';
import DemoMoment from './DemoMoment';

export default function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Paste your repo link.',
      desc: "Secondread pulls your app's structure through GitHub, read-only. Lovable, Bolt, and Replit all sync there already.",
    },
    {
      num: '02',
      title: 'The audit reads your code.',
      desc: 'It translates what it finds into plain English — and pins every single claim to a specific file, so nothing is hand-waving.',
    },
    {
      num: '03',
      title: 'Read your briefing.',
      desc: "Know what's draining money, what breaks at your next growth spurt, and exactly what to tell a contractor — by lunch.",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-[#FAFAF7] dark:bg-[#151A18] transition-colors">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl sm:text-[30px] font-serif font-semibold text-[#1C2321] dark:text-white leading-[1.2]">
            From repo link to briefing in minutes
          </h2>
        </div>

        {/* 3 Numbered Open Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {steps.map((step) => (
            <div key={step.num} className="space-y-3">
              <div className="text-sm font-semibold text-[#1E6B4E] dark:text-emerald-400 font-mono tracking-wider">
                STEP {step.num}
              </div>
              <h3 className="text-xl font-semibold text-[#1C2321] dark:text-white font-sans">
                {step.title}
              </h3>
              <p className="text-[16px] text-[#5C6663] dark:text-[#A3B2AE] leading-[1.6]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Demo Moment Section */}
        <DemoMoment />
      </div>
    </section>
  );
}
