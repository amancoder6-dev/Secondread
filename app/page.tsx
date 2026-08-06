'use client';

import React, { useState } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Problem from '@/components/Problem';
import HowItWorks from '@/components/HowItWorks';
import Benefits from '@/components/Benefits';
import Pricing from '@/components/Pricing';
import FAQ from '@/components/FAQ';
import FinalCTA from '@/components/FinalCTA';
import Footer from '@/components/Footer';
import ShareKitModal from '@/components/ShareKitModal';
import AuthModal from '@/components/AuthModal';
import SavedBriefingsModal from '@/components/SavedBriefingsModal';
import EmailCaptureForm from '@/components/EmailCaptureForm';
import { X } from 'lucide-react';

export default function Home() {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isShareKitOpen, setIsShareKitOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [isSavedBriefingsOpen, setIsSavedBriefingsOpen] = useState(false);

  const handleSelectTier = (tierName: string) => {
    setSelectedTier(tierName);
    setIsAuditModalOpen(true);
  };

  const handleOpenAuditModal = () => {
    setSelectedTier('none');
    setIsAuditModalOpen(true);
  };

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-[#F0F4F2] font-sans transition-colors">
          {/* Navigation */}
          <Navbar
            onOpenAudit={handleOpenAuditModal}
            onOpenAuth={handleOpenAuth}
            onOpenSavedBriefings={() => setIsSavedBriefingsOpen(true)}
          />

          {/* Main Page Sections with Strict Rhythm Alternation */}
          <main className="flex-1">
            {/* 1. Hero (background #FAFAF7) */}
            <Hero />

            {/* 2. Problem (surface #FFFFFF) */}
            <Problem />

            {/* 3. How It Works + Demo Moment (background #FAFAF7) */}
            <HowItWorks />

            {/* 4. Benefits (surface #FFFFFF) */}
            <Benefits />

            {/* 5. Pricing (background #FAFAF7) */}
            <Pricing onSelectTier={handleSelectTier} />

            {/* 6. FAQ (surface #FFFFFF) */}
            <FAQ />

            {/* 7. Final CTA (background #FAFAF7) */}
            <FinalCTA />
          </main>

          {/* Footer */}
          <Footer onOpenShareKit={() => setIsShareKitOpen(true)} />

          {/* Modal for Tier Reservation / Audit Capture */}
          {isAuditModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-lg w-full p-6 sm:p-8 space-y-6 relative shadow-sm animate-entrance">
                <button
                  onClick={() => setIsAuditModalOpen(false)}
                  className="absolute top-4 right-4 p-1.5 text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white rounded hover:bg-[#FAFAF7] dark:hover:bg-[#2A3431] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#1E6B4E] uppercase tracking-wider">
                    {selectedTier && selectedTier !== 'none'
                      ? `RESERVE ${selectedTier.toUpperCase()} TIER`
                      : 'FOUNDING USER EARLY ACCESS'}
                  </span>
                  <h3 className="text-xl font-serif font-semibold text-[#1C2321] dark:text-white">
                    {selectedTier && selectedTier !== 'none'
                      ? `Reserve your ${selectedTier} report spot`
                      : 'Get your free first code audit'}
                  </h3>
                  <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
                    Enter your email &amp; GitHub repository link to secure early access and your founding-user briefing.
                  </p>
                </div>

                <EmailCaptureForm
                  source={selectedTier && selectedTier !== 'none' ? `tier_${selectedTier.toLowerCase()}` : 'modal_cta'}
                  pricingTier={selectedTier || 'none'}
                  buttonText="Get my free audit"
                />
              </div>
            </div>
          )}

          {/* Share Kit Modal */}
          <ShareKitModal
            isOpen={isShareKitOpen}
            onClose={() => setIsShareKitOpen(false)}
          />

          {/* Auth Modal */}
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            initialMode={authMode}
          />

          {/* Saved Briefings Modal */}
          <SavedBriefingsModal
            isOpen={isSavedBriefingsOpen}
            onClose={() => setIsSavedBriefingsOpen(false)}
            onNewAudit={handleOpenAuditModal}
          />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
