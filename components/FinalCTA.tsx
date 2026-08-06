'use client';

import React from 'react';
import EmailCaptureForm from './EmailCaptureForm';

export default function FinalCTA() {
  return (
    <section className="py-24 bg-[#FAFAF7] dark:bg-[#151A18] transition-colors">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-3xl md:text-[32px] font-serif font-semibold text-[#1C2321] dark:text-white leading-[1.2]">
            Stop running your business on code you can&apos;t read.
          </h2>

          <p className="text-[17px] text-[#5C6663] dark:text-[#A3B2AE] max-w-xl mx-auto leading-[1.6]">
            Founding users get early access and their first full audit free — if the briefing doesn&apos;t tell you something you didn&apos;t know, you&apos;ve lost nothing.
          </p>

          <div className="pt-2 flex justify-center">
            <EmailCaptureForm source="final_cta" buttonText="Get my free audit" compact />
          </div>
        </div>
      </div>
    </section>
  );
}
