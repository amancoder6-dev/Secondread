'use client';

import React, { useState, useEffect } from 'react';
import {
  auth,
  signInWithGoogle,
  firebaseSignOut,
  onAuthStateChanged,
  claimOrVerifyOwner,
  updateLaunchHQSettings,
  subscribeLeads,
  User,
  LeadItem,
  LaunchHQSettings,
} from '@/lib/firebase';
import { Check, Copy, LogOut, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function AdminLaunchHQ() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  const [settings, setSettings] = useState<LaunchHQSettings | null>(null);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [liveUrl, setLiveUrl] = useState<string>('');
  const [visitors, setVisitors] = useState<number>(0);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Monitor Auth & Owner Status
  useEffect(() => {
    if (!auth) {
      const timer = setTimeout(() => setAuthLoading(false), 0);
      return () => clearTimeout(timer);
    }
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const { isOwner: ownerFlag, settings: hqSettings } = await claimOrVerifyOwner(currentUser);
        setIsOwner(ownerFlag);
        if (hqSettings) {
          setSettings(hqSettings);
          setLiveUrl(hqSettings.liveUrl || (typeof window !== 'undefined' ? window.location.origin : ''));
          setVisitors(hqSettings.visitors || 0);
          setChecklist(hqSettings.checklist || {});
        }
      } else {
        setIsOwner(null);
        setSettings(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to live Leads if owner
  useEffect(() => {
    if (!isOwner) return;
    const unsubLeads = subscribeLeads((newLeads) => {
      setLeads(newLeads);
    });
    return () => unsubLeads();
  }, [isOwner]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign in error:', err);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    setIsOwner(null);
  };

  const handleUpdateLiveUrl = (url: string) => {
    setLiveUrl(url);
    if (isOwner) {
      updateLaunchHQSettings({ liveUrl: url });
    }
  };

  const handleUpdateVisitors = (val: number) => {
    const num = Math.max(0, val);
    setVisitors(num);
    if (isOwner) {
      updateLaunchHQSettings({ visitors: num });
    }
  };

  const handleToggleChecklist = (key: string) => {
    const updated = { ...checklist, [key]: !checklist[key] };
    setChecklist(updated);
    if (isOwner) {
      updateLaunchHQSettings({ checklist: updated });
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const effectiveLiveUrl = liveUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://your-app-domain.com');

  // Launch Kit Posts Text
  const posts = [
    {
      key: 'post_reddit',
      caption: 'Post to Reddit r/github or Lovable/Replit creator forum',
      content: `I spent the last 3 weeks auditing non-technical founder codebases built on AI platforms like Lovable, Replit, and Bolt. The #1 pattern I kept seeing: apps work great at 10 users, but non-dev founders get hit with hidden API retry loops, hardcoded keys in client bundles, and scaling bottlenecks when traffic spikes.

I put together a page for this to help founders get a plain-English repo audit: money drains, scale ceilings, and what to ask a contractor to fix.

${effectiveLiveUrl}

Would love honest feedback on whether this breakdown matches what you're seeing in AI-built apps.`,
    },
    {
      key: 'post_linkedin',
      caption: 'Post to LinkedIn or X',
      content: `Most non-technical founders building with AI code tools don't lose sleep over clean code — they lose sleep over unexpected $1,400 cloud bills and mysterious crashes during demo week.

After analyzing AI-generated codebases, the gap isn't "can AI write code?" — it's "do you understand what your app is costing you?"

I put together a page for this that translates GitHub repos into plain-English founder briefings:
- Money drains (hidden API loops & unthrottled calls)
- Scale ceilings (database bottlenecks)
- Contractor fix lists (exact files & lines)

${effectiveLiveUrl}

Feedback welcome!`,
    },
    {
      key: 'post_indiehackers',
      caption: 'Post to Indie Hackers or Founder Community',
      content: `If you built your V1 using Lovable or Replit without a technical co-founder, you probably have 2 big questions: how much will this cost to run at scale, and what will break first when real users sign up?

I put together a page for this that scans your GitHub repo and hands you a 3-minute plain-English briefing without developer jargon.

Check it out here: ${effectiveLiveUrl}

If you drop your repo link, I'm happy to review the briefing with you personally.`,
    },
    {
      key: 'post_dm',
      caption: 'Send via Direct Message to non-technical founders',
      content: `Hey [Name], saw you're building your app with AI tools! I put together a quick tool for non-technical founders that scans your GitHub repo and spots hidden cloud money drains or scaling bottlenecks before launch:

${effectiveLiveUrl}

If you'd like a quick sanity check on your codebase before scaling up, feel free to drop your link.`,
    },
  ];

  // Welcome Emails Text
  const emails = [
    {
      key: 'email_instant',
      caption: 'Send immediately after email capture',
      subjects: [
        'Option A: Your Secondread code audit request is confirmed',
        'Option B: What happens next with your repo audit',
      ],
      content: `Thanks for requesting your Secondread repo audit.

Here is exactly what happens next:
We review your GitHub repository structure, analyze third-party SDK calls, and evaluate database queries to spot hidden money drains and scaling ceilings before they hit your infrastructure bill.

You will receive your completed plain-English briefing directly in your inbox within 24 hours.

If there are specific areas or cost concerns you'd like us to focus on, simply reply to this email and let me know.

Check your status anytime: ${effectiveLiveUrl}`,
    },
    {
      key: 'email_day2',
      caption: 'Send on Day 2',
      subjects: [
        'Option A: The #1 hidden cost in AI-built codebases',
        'Option B: Quick question about your AI app build',
      ],
      content: `When non-technical founders build on Lovable or Replit, the most frequent surprise isn't missing features — it's third-party API loops that trigger hundreds of unthrottled requests per minute.

Because AI coders prioritize making features work immediately, retry logic and rate limits are often left unconfigured. In one audit, a simple search feature was firing 42 API calls per user keystroke.

Are you noticing any unexpected API charges or performance slowdowns in your app right now?

Reply and tell me your situation — I read every response.`,
    },
    {
      key: 'email_day5',
      caption: 'Send on Day 5',
      subjects: [
        'Option A: Can you trust an AI code audit report?',
        'Option B: Your action plan for AI code debt',
      ],
      content: `The #1 question non-technical founders ask about automated code reviews is: "Can I trust an AI report about AI-written code?"

That objection makes complete sense. That's why every Secondread briefing doesn't give you generic advice — every finding pins directly to a specific file name and line number in your repository that you or a contractor can inspect immediately.

If you are ready to fix your top 3 scale ceilings before your next user cohort, reserve your full contractor action package here:

${effectiveLiveUrl}`,
    },
  ];

  // Checklist Items
  const checklistItems = [
    { key: 'item_live', label: 'Page live' },
    { key: 'item_channel1', label: 'Shared to channel 1 (Reddit r/github / Niche forum)' },
    { key: 'item_channel2', label: 'Shared to channel 2 (LinkedIn / X)' },
    { key: 'item_channel3', label: 'Shared to channel 3 (Indie Hackers / Founder Community)' },
    { key: 'item_dms', label: 'DMs sent to 5 non-tech founders' },
    { key: 'item_visitors', label: '100 visitors reached' },
    { key: 'item_verdict', label: 'Read the verdict' },
  ];

  // Calculate signups stats
  const totalLeads = leads.length;

  // Count per day calculation
  const leadsPerDay: Record<string, number> = {};
  leads.forEach((l) => {
    const day = l.timestamp ? new Date(l.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today';
    leadsPerDay[day] = (leadsPerDay[day] || 0) + 1;
  });

  // Verdict calculation
  const signupRate = visitors > 0 ? (totalLeads / visitors) * 100 : 0;
  let verdictText = '';
  let verdictStyle = '';

  if (visitors === 0) {
    verdictText = 'Enter your approximate visitor count above to compute your verdict.';
    verdictStyle = 'text-[#5C6663] dark:text-[#A3B2AE]';
  } else if (signupRate >= 10) {
    verdictText = 'Real interest. Build the full product.';
    verdictStyle = 'text-[#1E6B4E] dark:text-emerald-400 font-bold';
  } else if (signupRate >= 3) {
    verdictText = "There's a pulse but the pitch is off. Change the headline or the offer and share again.";
    verdictStyle = 'text-amber-700 dark:text-amber-400 font-bold';
  } else {
    verdictText = "Let this one go and grab the next idea. That's the system working.";
    verdictStyle = 'text-rose-700 dark:text-rose-400 font-bold';
  }

  // 1. Loading State
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-white flex items-center justify-center p-4">
        <div className="flex items-center gap-3 text-[#5C6663] dark:text-[#A3B2AE]">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span className="text-sm font-sans">Checking authorization...</span>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated State
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-white flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-md w-full p-8 space-y-6 shadow-sm animate-entrance">
          <div className="space-y-2 text-center">
            <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">RESTRICTED ACCESS</span>
            <h1 className="text-2xl font-serif font-semibold">Secondread Launch HQ</h1>
            <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
              Sign in with Google to claim or access your private founder launch dashboard.
            </p>
          </div>
          <button
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 cursor-pointer"
          >
            {signingIn ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Sign in with Google</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // 3. Access Denied State (Not the owner)
  if (isOwner === false) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-white flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-md w-full p-8 space-y-6 shadow-sm text-center animate-entrance">
          <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
          <div className="space-y-2">
            <h1 className="text-xl font-serif font-semibold">Access Denied</h1>
            <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
              Launch HQ is locked to the primary app owner account. The signed-in account ({user.email}) does not match the owner document in Firestore.
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="btn-secondary w-full py-2.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. Authorized Owner Dashboard (Single Column Layout)
  return (
    <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-white font-sans transition-colors">
      {/* Compact App Header (No Marketing Nav) */}
      <header className="border-b border-[#E3E1DA] dark:border-[#2D3835] bg-white dark:bg-[#1E2523]">
        <div className="max-w-[780px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-serif font-bold text-lg text-[#1C2321] dark:text-white">Secondread</span>
            <span className="text-[#E3E1DA] dark:text-[#2D3835]">/</span>
            <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">LAUNCH HQ</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE] hidden sm:inline">{user.email}</span>
            <button
              onClick={handleSignOut}
              className="text-xs text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Single Column Layout */}
      <main className="max-w-[780px] mx-auto px-4 py-10 space-y-12">
        {/* Title Header */}
        <div className="space-y-1 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-6">
          <h1 className="text-2xl font-serif font-semibold">Launch Operations</h1>
          <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
            Track leads, copy channel posts & emails, complete the checklist, and evaluate validation verdict.
          </p>
        </div>

        {/* SECTION 1: SIGNUPS FEED */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">
              1. Signups Feed
            </h2>
            <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE]">Realtime Firestore Feed</span>
          </div>

          <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-6">
            {/* Total Count & Per-Day Row (Columns allowed for short numbers) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[#E3E1DA] dark:border-[#2D3835]">
              <div>
                <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase">Total Leads</p>
                <p className="text-3xl font-serif font-bold text-[#1C2321] dark:text-white mt-1">{totalLeads}</p>
              </div>
              {Object.entries(leadsPerDay).slice(0, 3).map(([day, count]) => (
                <div key={day}>
                  <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase">{day}</p>
                  <p className="text-xl font-serif font-semibold text-[#1C2321] dark:text-white mt-1">{count} signups</p>
                </div>
              ))}
            </div>

            {/* Leads List */}
            {leads.length === 0 ? (
              <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE] py-4 text-center">
                No signups recorded yet. Share your launch posts below to get your first visitors.
              </p>
            ) : (
              <div className="space-y-3">
                {leads.map((lead, idx) => (
                  <div
                    key={lead.id || idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between text-sm pt-2 first:pt-0 pb-3 border-b border-[#E3E1DA]/50 dark:border-[#2D3835]/50 last:border-0 gap-2"
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#1C2321] dark:text-white">{lead.email}</p>
                      <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE]">
                        CTA Source: {lead.source} {lead.pricingTier && lead.pricingTier !== 'none' ? `• Tier: ${lead.pricingTier}` : ''}
                      </p>
                    </div>
                    <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE] font-mono">
                      {lead.timestamp ? new Date(lead.timestamp).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' }) : 'Just now'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 2: LAUNCH KIT */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">
              2. Launch Kit
            </h2>
          </div>

          {/* Single Level Card containing Live URL Input & Posts */}
          <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-8">
            {/* Live URL Field */}
            <div className="space-y-2">
              <label className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase font-bold tracking-wider block">
                Your Live App URL (replaces [YOUR LINK] in all copy below)
              </label>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => handleUpdateLiveUrl(e.target.value)}
                placeholder="https://ais-pre-veo5mckvzx6k57qxdk7dgp-634075910391.asia-east1.run.app"
                className="w-full px-4 py-2.5 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-sm text-[#1C2321] dark:text-white focus:outline-none focus:border-[#1E6B4E]"
              />
            </div>

            {/* Stacked Post Cards (Document style, 1-column, no nested borders) */}
            <div className="space-y-8 pt-4 border-t border-[#E3E1DA] dark:border-[#2D3835]">
              {posts.map((post) => (
                <div key={post.key} className="space-y-3">
                  <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                    {post.caption}
                  </span>
                  <p className="text-[15px] leading-relaxed text-[#1C2321] dark:text-[#E3E1DA] whitespace-pre-wrap font-sans max-w-[75ch]">
                    {post.content}
                  </p>
                  <div>
                    <button
                      onClick={() => copyToClipboard(post.content, post.key)}
                      className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === post.key ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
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
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: WELCOME EMAILS */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">
            3. Welcome Emails
          </h2>

          <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-8">
            {emails.map((email) => (
              <div key={email.key} className="space-y-3 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-8 last:border-0 last:pb-0">
                <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                  {email.caption}
                </span>

                {/* Subject Line Options */}
                <div className="space-y-1 text-xs text-[#5C6663] dark:text-[#A3B2AE]">
                  <p className="font-semibold text-[#1C2321] dark:text-white">Subject Lines:</p>
                  {email.subjects.map((sub, sIdx) => (
                    <p key={sIdx} className="font-mono">{sub}</p>
                  ))}
                </div>

                {/* Body Text */}
                <p className="text-[15px] leading-relaxed text-[#1C2321] dark:text-[#E3E1DA] whitespace-pre-wrap font-sans max-w-[75ch] pt-1">
                  {email.content}
                </p>

                {/* Single Copy Button */}
                <div>
                  <button
                    onClick={() => copyToClipboard(`Subject: ${email.subjects[0]}\n\n${email.content}`, email.key)}
                    className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === email.key ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied email text</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy email text</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: CHECKLIST */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">
            4. Launch Checklist
          </h2>

          <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-4">
            {checklistItems.map((item) => {
              const checked = !!checklist[item.key];
              return (
                <label
                  key={item.key}
                  className="flex items-center gap-3 cursor-pointer py-1.5 hover:opacity-80 transition-opacity"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleChecklist(item.key)}
                    className="w-4 h-4 rounded text-[#1E6B4E] focus:ring-[#1E6B4E] accent-[#1E6B4E] cursor-pointer"
                  />
                  <span className={`text-sm ${checked ? 'line-through text-[#5C6663] dark:text-[#A3B2AE]' : 'text-[#1C2321] dark:text-white font-medium'}`}>
                    {item.label}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* SECTION 5: VERDICT */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">
            5. Validation Verdict
          </h2>

          <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase font-bold tracking-wider block">
                Approximate Total Visitors
              </label>
              <input
                type="number"
                min="0"
                value={visitors || ''}
                onChange={(e) => handleUpdateVisitors(parseInt(e.target.value || '0', 10))}
                placeholder="e.g. 100"
                className="w-full max-w-xs px-4 py-2.5 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-sm text-[#1C2321] dark:text-white focus:outline-none focus:border-[#1E6B4E]"
              />
            </div>

            <div className="pt-4 border-t border-[#E3E1DA] dark:border-[#2D3835] space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5C6663] dark:text-[#A3B2AE]">
                <span>Conversion Rate:</span>
                <span className="font-mono font-bold text-[#1C2321] dark:text-white">
                  {visitors > 0 ? `${signupRate.toFixed(1)}%` : '0%'} ({totalLeads} signups / {visitors} visitors)
                </span>
              </div>

              <div className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-1">
                <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                  VERDICT RESULT
                </span>
                <p className={`text-base ${verdictStyle}`}>
                  {verdictText}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
