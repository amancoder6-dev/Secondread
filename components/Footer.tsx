'use client';

import React from 'react';
import Image from 'next/image';
import { Share2 } from 'lucide-react';

interface FooterProps {
  onOpenShareKit: () => void;
}

export default function Footer({ onOpenShareKit }: FooterProps) {
  return (
    <footer className="bg-surface dark:bg-[#1E2523] border-t border-[#E3E1DA] dark:border-[#2D3835] py-12 transition-colors">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Image
              src="/logo.svg"
              alt="Secondread logo"
              width={24}
              height={24}
              className="w-6 h-6 object-contain dark:invert dark:brightness-200"
            />
            <span className="font-serif font-semibold text-lg text-[#1C2321] dark:text-white">
              Secondread
            </span>
            <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE] ml-2 border-l border-[#E3E1DA] dark:border-[#2D3835] pl-2">
              Plain-English code audits for non-technical founders
            </span>
          </div>

          <div className="flex items-center gap-6 text-sm text-[#5C6663] dark:text-[#A3B2AE]">
            <button
              onClick={onOpenShareKit}
              className="inline-flex items-center gap-1.5 text-[#1E6B4E] dark:text-emerald-400 font-medium hover:underline cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Kit</span>
            </button>
            <a href="#how-it-works" className="hover:text-[#1C2321] dark:hover:text-white transition-colors">
              How it works
            </a>
            <a href="#pricing" className="hover:text-[#1C2321] dark:hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-[#1C2321] dark:hover:text-white transition-colors">
              FAQ
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E3E1DA]/60 dark:border-[#2D3835] flex flex-col sm:flex-row items-center justify-between text-xs text-[#5C6663] dark:text-[#A3B2AE] gap-2">
          <p>© {new Date().getFullYear()} Secondread Inc. All rights reserved.</p>
          <p>Read-only analysis via GitHub API. Built for Lovable, Bolt, and Replit apps.</p>
        </div>
      </div>
    </footer>
  );
}
