'use client';

import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

interface ShareKitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareKitModal({ isOpen, onClose }: ShareKitModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://secondread.ai';

  const posts = [
    {
      key: 'ih',
      title: 'Indie Hackers Post',
      content: `Talking to founders who shipped with Lovable or Bolt, the same story keeps coming up: the app makes real money, then the hosting bill spikes or something breaks, and the only options are a freelancer quoting thousands or a tool like SonarQube that assumes you're an engineer. The owner can't read either answer. I've been working on a fix: an audit that reads your repo and returns a briefing in plain English — what's draining money, what breaks at your next growth threshold, and the exact file to point a contractor at. I put together a page for it and I'd genuinely value honest feedback from anyone running an AI-built app with revenue — especially whether the sample finding on the page would actually be useful to you. ${currentUrl}`,
    },
    {
      key: 'linkedin',
      title: 'LinkedIn Post',
      content: `There's a new kind of technical debt nobody's naming: profitable apps whose owners can't read a line of the code. AI builders like Lovable and Replit made shipping easy — but when the infrastructure bill doubles, the founder has no way to judge a freelancer's quote or an audit tool's output, because both speak engineer. I've been researching this and building a code audit that reports in the founder's language instead: money drains, scaling ceilings, and what to tell a contractor, every claim tied to a specific file. I put together a page for it. If you run — or advise — a business on AI-built code, I'd appreciate a blunt read on whether this would earn a spot in your workflow. ${currentUrl}`,
    },
    {
      key: 'slack',
      title: 'Founder Slack Group Post',
      content: `Question for anyone here running an app built with Lovable/Bolt/Replit: when your hosting bill jumped or a freelancer quoted you for "database work," how did you decide whether it was legit? I've been digging into this problem and building an audit that reads your repo and explains it in plain English — which services are burning money, what breaks at the next scale point, and the exact file to hand a contractor. I put together a page for it and I'm looking for honest feedback before going further, especially from anyone who's been burned by a quote they couldn't evaluate. ${currentUrl}`,
    },
    {
      key: 'dm',
      title: 'Direct Message (1:1)',
      content: `I'm building a plain-English code audit for founders running apps built with tools like Lovable — it flags what's draining money and what breaks at scale, with every finding tied to a specific file you can hand a contractor. I put together a page for it and since you live this problem, I'd really value your honest take: ${currentUrl}`,
    },
  ];

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative shadow-sm animate-entrance">
        <div className="flex items-center justify-between border-b border-[#E3E1DA] dark:border-[#2D3835] pb-4">
          <div>
            <span className="text-xs font-bold text-[#1E6B4E] dark:text-emerald-400 uppercase tracking-wider">FOUNDER COMMUNITY KIT</span>
            <h3 className="text-xl font-serif font-semibold text-[#1C2321] dark:text-white">
              Secondread Launch Share Kit
            </h3>
            <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE] mt-0.5">
              Copy ready-to-post messages for your founder networks.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white rounded hover:bg-[#FAFAF7] dark:hover:bg-[#2A3431] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {posts.map((post) => (
            <div key={post.key} className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1E6B4E] dark:text-emerald-400 uppercase tracking-wider">
                  {post.title}
                </span>
                <button
                  onClick={() => handleCopy(post.key, post.content)}
                  className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === post.key ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1E6B4E] dark:text-emerald-400" />
                      <span>Copied post text</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy post text</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm text-[#1C2321] dark:text-[#E3E1DA] font-sans leading-relaxed whitespace-pre-wrap">
                {post.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
