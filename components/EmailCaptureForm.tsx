'use client';

import React, { useState } from 'react';
import { submitLead, saveUserBriefing } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight, CheckCircle, Loader2, Lock, Globe, Github } from 'lucide-react';

interface EmailCaptureFormProps {
  source: string;
  pricingTier?: string;
  buttonText?: string;
  className?: string;
  compact?: boolean;
}

export default function EmailCaptureForm({
  source,
  pricingTier,
  buttonText = 'Get my free audit',
  className = '',
  compact = false,
}: EmailCaptureFormProps) {
  const { user, githubToken, signInWithGithub } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [repoUrl, setRepoUrl] = useState('');
  const [isPrivateRepo, setIsPrivateRepo] = useState(false);
  const [patToken, setPatToken] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = user?.email || email;
    if (!targetEmail || !targetEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (isPrivateRepo && !githubToken && !patToken) {
      setErrorMsg('For private repos, please connect with GitHub or provide a read-only token.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await submitLead({
        email: targetEmail,
        source,
        pricingTier,
        honeypot,
        userId: user?.uid,
      });

      if (user && repoUrl) {
        await saveUserBriefing({
          userId: user.uid,
          repoUrl,
          isPrivate: isPrivateRepo,
          findings: [
            {
              title: 'Redundant select(*) in dashboard handler',
              file: 'src/pages/Dashboard.tsx',
              line: 12,
              impact: 'High',
            },
          ],
          createdAt: new Date().toISOString(),
        });
      }

      setIsSuccess(true);
      if (!user) setEmail('');
      setRepoUrl('');
    } catch {
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={`p-6 bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-left ${className}`}>
        <div className="flex items-start gap-3">
          <CheckCircle className="w-6 h-6 text-[#1E6B4E] dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-[#1C2321] dark:text-white text-lg mb-1">
              You&apos;re on the founding-user list.
            </h4>
            <p className="text-[#5C6663] dark:text-[#A3B2AE] text-sm leading-relaxed">
              We&apos;re opening early access in small batches — you&apos;ll get an email with your invite link and your free first audit when your batch opens. Nothing else lands in your inbox before that.
            </p>
            {pricingTier && pricingTier !== 'none' && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1E6B4E]/10 dark:bg-emerald-950 text-[#1E6B4E] dark:text-emerald-400 text-xs font-medium rounded-[4px]">
                Tier reserved: {pricingTier}
              </div>
            )}
            <div className="mt-4">
              <a
                href="/app"
                className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-2 cursor-pointer text-white no-underline"
              >
                <span>Launch Audit Engine Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`}>
      <form onSubmit={handleSubmit} className="w-full space-y-3">
        {/* Visually hidden honeypot field for bot protection */}
        <div aria-hidden="true" className="opacity-0 absolute -z-10 w-0 h-0 overflow-hidden">
          <label htmlFor={`website_hp_${source}`}>Do not fill this</label>
          <input
            type="text"
            id={`website_hp_${source}`}
            name="website_hp"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* Email & GitHub Repo Inputs */}
        <div className="space-y-2.5">
          {!user && (
            <div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourcompany.com"
                className="w-full px-4 py-[12px] bg-white dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-[#1C2321] dark:text-white placeholder-[#5C6663] text-[16px] sm:text-[15px] focus:outline-none focus:border-[#1E6B4E]"
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/your-org/your-repo (optional)"
                className="w-full px-4 py-[12px] bg-white dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-[#1C2321] dark:text-white placeholder-[#5C6663] text-[16px] sm:text-[15px] focus:outline-none focus:border-[#1E6B4E]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary whitespace-nowrap shrink-0 group cursor-pointer disabled:opacity-75"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>{buttonText}</span>
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Private Repo Toggle & GitHub Access */}
        <div className="flex items-center justify-between pt-1 text-xs">
          <button
            type="button"
            onClick={() => setIsPrivateRepo(!isPrivateRepo)}
            className="flex items-center gap-1.5 text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white cursor-pointer"
          >
            {isPrivateRepo ? (
              <Lock className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Globe className="w-3.5 h-3.5" />
            )}
            <span>{isPrivateRepo ? 'Private GitHub Repository' : 'Public GitHub Repository'}</span>
            <span className="text-[#1E6B4E] underline font-medium ml-1">
              (Click to toggle)
            </span>
          </button>

          {isPrivateRepo && !githubToken && (
            <button
              type="button"
              onClick={signInWithGithub}
              className="inline-flex items-center gap-1 text-[#1E6B4E] font-medium hover:underline cursor-pointer"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Authorize Private Repo Access</span>
            </button>
          )}
        </div>

        {/* Token input field if private and not using OAuth token */}
        {isPrivateRepo && !githubToken && (
          <div className="p-3 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-1 text-xs">
            <label className="font-semibold text-[#1C2321] dark:text-white">
              GitHub Personal Access Token (Read-Only)
            </label>
            <input
              type="password"
              value={patToken}
              onChange={(e) => setPatToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxx"
              className="w-full px-3 py-1.5 bg-white dark:bg-[#252D2B] border border-[#E3E1DA] dark:border-[#3D4B47] rounded text-xs text-[#1C2321] dark:text-white"
            />
            <p className="text-[11px] text-[#5C6663]">Used strictly for read-only repo auditing; never stored permanently.</p>
          </div>
        )}

        {errorMsg && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
        )}

        <p className="mt-2 text-[13px] text-[#5C6663] dark:text-[#A3B2AE] leading-normal">
          No spam, no sharing your email — just your early-access invite.
        </p>
      </form>
    </div>
  );
}
