'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { LogOut, FileText, Lock } from 'lucide-react';

interface NavbarProps {
  onOpenAudit: () => void;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onOpenSavedBriefings: () => void;
}

export default function Navbar({ onOpenAudit, onOpenAuth, onOpenSavedBriefings }: NavbarProps) {
  const { user, logout, githubToken } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF7]/95 dark:bg-[#1A201E]/95 backdrop-blur-sm border-b border-[#E3E1DA] dark:border-[#2D3835] transition-colors">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* Logo + Wordmark */}
        <a href="#" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 relative flex items-center justify-center">
            <Image
              src="/logo.svg"
              alt="Secondread emblem"
              width={32}
              height={32}
              className="w-8 h-8 object-contain dark:invert dark:brightness-200"
            />
          </div>
          <span className="font-serif font-semibold text-2xl tracking-tight text-[#1C2321] dark:text-white">
            Secondread
          </span>
        </a>

        {/* Links */}
        <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#1C2321]/80 dark:text-[#E3E1DA]">
          <a href="#how-it-works" className="hover:text-[#1E6B4E] dark:hover:text-emerald-400 transition-colors">
            How it works
          </a>
          <a href="#pricing" className="hover:text-[#1E6B4E] dark:hover:text-emerald-400 transition-colors">
            Pricing
          </a>
          <a href="#faq" className="hover:text-[#1E6B4E] dark:hover:text-emerald-400 transition-colors">
            FAQ
          </a>
        </nav>

        {/* Actions: Theme Toggle + Auth Status + Audit Button */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-[#252D2B] border border-[#E3E1DA] dark:border-[#3D4B47] rounded-[6px] text-xs font-semibold text-[#1C2321] dark:text-white hover:bg-[#FAFAF7] dark:hover:bg-[#2D3835] cursor-pointer"
              >
                <div className="w-5 h-5 rounded-full bg-[#1E6B4E] text-white flex items-center justify-center text-[10px] uppercase font-bold">
                  {user.email ? user.email[0] : 'U'}
                </div>
                <span className="hidden sm:inline max-w-[120px] truncate">{user.email?.split('@')[0]}</span>
                {githubToken && (
                  <span title="GitHub Private Repo Access Active">
                    <Lock className="w-3 h-3 text-amber-500 shrink-0" />
                  </span>
                )}
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#E3E1DA] dark:border-[#2D3835]">
                    <p className="text-xs font-semibold text-[#1C2321] dark:text-white truncate">{user.email}</p>
                    <p className="text-[11px] text-[#5C6663] dark:text-[#A3B2AE]">
                      {githubToken ? 'GitHub Connected' : 'Public Repos Only'}
                    </p>
                  </div>

                  <a
                    href="/app"
                    className="w-full text-left px-4 py-2 text-xs text-[#1C2321] dark:text-[#E3E1DA] hover:bg-[#FAFAF7] dark:hover:bg-[#2D3835] flex items-center gap-2 cursor-pointer no-underline"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#1E6B4E]" />
                    <span>My Saved Briefings (App)</span>
                  </a>

                  <button
                    onClick={() => { setUserMenuOpen(false); logout(); }}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-[#FAFAF7] dark:hover:bg-[#2D3835] flex items-center gap-2 cursor-pointer border-t border-[#E3E1DA] dark:border-[#2D3835]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('signin')}
              className="px-3.5 py-2 text-xs font-semibold text-[#1C2321] dark:text-[#E3E1DA] hover:text-[#1E6B4E] dark:hover:text-emerald-400 transition-colors cursor-pointer hidden sm:block"
            >
              Sign In
            </button>
          )}

          <a
            href="/app"
            className="btn-primary text-xs sm:text-sm px-4 sm:px-5 py-2 sm:py-2.5 cursor-pointer no-underline inline-flex items-center"
          >
            Launch Audit Engine
          </a>
        </div>
      </div>
    </header>
  );
}
