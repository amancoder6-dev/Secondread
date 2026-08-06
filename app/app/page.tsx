'use client';

import React, { useState, useEffect } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import ThemeToggle from '@/components/ThemeToggle';
import {
  saveUserBriefing,
  getUserBriefings,
  BriefingRecord,
} from '@/lib/firebase';
import RepoStructureD3Graph from '@/components/RepoStructureD3Graph';
import BriefingTimelineView from '@/components/BriefingTimelineView';
import ContractorEmailModal from '@/components/ContractorEmailModal';
import { exportBriefingPDF } from '@/lib/exportPDF';
import Link from 'next/link';
import {
  ShieldAlert,
  Terminal,
  FileText,
  History,
  Calculator,
  Settings,
  LogOut,
  RefreshCw,
  Copy,
  Check,
  Download,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Search,
  Mail,
  List,
  GitBranch,
} from 'lucide-react';

export default function ApplicationWrapper() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ApplicationCore />
      </AuthProvider>
    </ThemeProvider>
  );
}

function ApplicationCore() {
  const { user, loading: authLoading, signInWithGoogle, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'audit' | 'history' | 'calculator' | 'settings'>('audit');

  // Audit Form State
  const [repoUrl, setRepoUrl] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [appType, setAppType] = useState('Lovable / Bolt / Replit MVP');
  const [primaryConcern, setPrimaryConcern] = useState('Hidden cloud costs & API loops');
  const [inputMode, setInputMode] = useState<'url' | 'code'>('url');

  // Audit Process State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [auditResult, setAuditResult] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [copiedTaskIdx, setCopiedTaskIdx] = useState<number | null>(null);

  // History State
  const [briefings, setBriefings] = useState<BriefingRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [vaultSubView, setVaultSubView] = useState<'list' | 'timeline'>('timeline');

  // Modal State
  const [activeEmailTask, setActiveEmailTask] = useState<any | null>(null);

  // Calculator State
  const [monthlyUsers, setMonthlyUsers] = useState(250);
  const [currentCloudCost, setCurrentCloudCost] = useState(180);
  const [contractorRate, setContractorRate] = useState(85);

  const steps = [
    'Parsing application structure & dependencies...',
    'Scanning for unthrottled API loops & missing debounces...',
    'Evaluating database connection pools & unindexed queries...',
    'Calculating estimated monthly cloud waste & scale ceilings...',
    'Formulating plain-English contractor action tasks...',
  ];

  const loadHistory = React.useCallback(async () => {
    if (!user) return;
    setHistoryLoading(true);
    try {
      const records = await getUserBriefings(user.uid);
      setBriefings(records);
    } catch (err) {
      console.error('Error loading briefings history:', err);
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);

  // Load user history when user or tab changes
  useEffect(() => {
    if (user && activeTab === 'history') {
      const timer = setTimeout(() => {
        loadHistory();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab, loadHistory]);

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (inputMode === 'url' && !repoUrl.trim()) {
      setErrorMessage('Please enter a GitHub repository URL.');
      return;
    }

    if (inputMode === 'code' && (!codeSnippet || codeSnippet.trim().length < 10)) {
      setErrorMessage('Please paste at least 10 characters of code or configuration text.');
      return;
    }

    // Client-side file/code size safety check
    if (codeSnippet.length > 50000) {
      setErrorMessage('Code input is larger than 50KB. Please submit core component/API files or a repository URL.');
      return;
    }

    setIsAnalyzing(true);
    setProgressStep(0);
    setAuditResult(null);
    setIsSaved(false);

    // Animate progress steps
    const stepInterval = setInterval(() => {
      setProgressStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 1800);

    try {
      const response = await fetch('/api/audit/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoUrl: inputMode === 'url' ? repoUrl.trim() : '',
          codeSnippet: inputMode === 'code' ? codeSnippet : '',
          appType,
          primaryConcern,
        }),
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to complete code audit analysis.');
      }

      setAuditResult(data.briefing);

      // Auto-save to Firestore if user is authenticated
      if (user) {
        await saveUserBriefing({
          userId: user.uid,
          repoUrl: repoUrl || 'Custom Code Snippet',
          isPrivate: true,
          findings: [data.briefing],
          createdAt: new Date().toISOString(),
        });
        setIsSaved(true);
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveToVault = async () => {
    if (!user || !auditResult) return;
    try {
      await saveUserBriefing({
        userId: user.uid,
        repoUrl: repoUrl || 'Custom Code Snippet',
        isPrivate: true,
        findings: [auditResult],
        createdAt: new Date().toISOString(),
      });
      setIsSaved(true);
    } catch (err) {
      console.error('Error saving briefing:', err);
    }
  };

  const handleCopyTask = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedTaskIdx(idx);
    setTimeout(() => setCopiedTaskIdx(null), 2000);
  };

  const handleExportSpec = () => {
    if (!auditResult) return;
    exportBriefingPDF({
      repoUrl: repoUrl || 'Custom Code Briefing',
      userEmail: user?.email || undefined,
      auditResult,
    });
  };

  // Auth Loading Screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-white flex items-center justify-center p-4">
        <div className="flex items-center gap-3 text-[#5C6663] dark:text-[#A3B2AE]">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span className="text-sm font-sans">Loading Secondread App...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated Redirect / Sign In View
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-white flex items-center justify-center p-4 font-sans">
        <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-md w-full p-8 space-y-6 shadow-sm animate-entrance">
          <div className="text-center space-y-2">
            <div className="w-10 h-10 bg-[#1E6B4E]/10 rounded-full flex items-center justify-center mx-auto text-[#1E6B4E]">
              <Terminal className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-serif font-semibold text-[#1C2321] dark:text-white">Sign In to Secondread</h1>
            <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
              Access your code audit engine and saved contractor briefings.
            </p>
          </div>

          <button
            onClick={signInWithGoogle}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2.5 cursor-pointer"
          >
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
            <span>Continue with Google</span>
          </button>

          <div className="pt-4 border-t border-[#E3E1DA] dark:border-[#2D3835] text-center">
            <Link href="/" className="text-xs text-[#5C6663] dark:text-[#A3B2AE] hover:underline">
              &larr; Back to Landing Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // App Main Shell (Exclusive for Product Tooling)
  return (
    <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#151A18] text-[#1C2321] dark:text-white font-sans transition-colors">
      {/* Minimal App Header (No Marketing Links) */}
      <header className="border-b border-[#E3E1DA] dark:border-[#2D3835] bg-white dark:bg-[#1E2523] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-serif font-bold text-lg text-[#1C2321] dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 bg-[#1E6B4E] rounded flex items-center justify-center text-white text-xs">2</span>
              Secondread
            </span>
            <span className="text-[#E3E1DA] dark:text-[#2D3835]">/</span>
            <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider">
              {activeTab === 'audit' && 'Code Audit Engine'}
              {activeTab === 'history' && 'Briefings Vault'}
              {activeTab === 'calculator' && 'Cost Calculator'}
              {activeTab === 'settings' && 'Account Settings'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#5C6663] dark:text-[#A3B2AE] bg-[#FAFAF7] dark:bg-[#151A18] px-2.5 py-1 rounded border border-[#E3E1DA] dark:border-[#2D3835]">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>{user.email}</span>
            </div>
            <button
              onClick={logout}
              className="text-xs text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white flex items-center gap-1 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Navigation Tabs (Single Clear Primary Active State) */}
        <div className="flex items-center gap-2 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 text-sm font-medium rounded-[6px] transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-[#1E6B4E] text-white shadow-xs'
                : 'text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Audit Engine</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 text-sm font-medium rounded-[6px] transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-[#1E6B4E] text-white shadow-xs'
                : 'text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Briefings Vault</span>
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-4 py-2 text-sm font-medium rounded-[6px] transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'calculator'
                ? 'bg-[#1E6B4E] text-white shadow-xs'
                : 'text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Cost Calculator</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-sm font-medium rounded-[6px] transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#1E6B4E] text-white shadow-xs'
                : 'text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>

        {/* TAB 1: CODE AUDIT ENGINE */}
        {activeTab === 'audit' && (
          <div className="space-y-8">
            {/* Input Section */}
            <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-serif font-semibold text-[#1C2321] dark:text-white">
                  Run Plain-English Code Audit
                </h2>
                <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
                  Submit your GitHub repo link or paste code snippets from your Lovable, Bolt, or Replit project.
                </p>
              </div>

              <form onSubmit={handleRunAudit} className="space-y-6">
                {/* Input Mode Selector */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInputMode('url')}
                    className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                      inputMode === 'url'
                        ? 'bg-[#1E6B4E]/10 text-[#1E6B4E] border-[#1E6B4E]'
                        : 'border-[#E3E1DA] dark:border-[#2D3835] text-[#5C6663] dark:text-[#A3B2AE]'
                    }`}
                  >
                    GitHub Repo URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('code')}
                    className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                      inputMode === 'code'
                        ? 'bg-[#1E6B4E]/10 text-[#1E6B4E] border-[#1E6B4E]'
                        : 'border-[#E3E1DA] dark:border-[#2D3835] text-[#5C6663] dark:text-[#A3B2AE]'
                    }`}
                  >
                    Paste Code / Files
                  </button>
                </div>

                {inputMode === 'url' ? (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                      GitHub Repository URL
                    </label>
                    <input
                      type="url"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/username/my-ai-built-app"
                      className="w-full px-4 py-2.5 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-sm text-[#1C2321] dark:text-white focus:outline-none focus:border-[#1E6B4E]"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                      Paste Code Snippet / Component / Config Text
                    </label>
                    <textarea
                      rows={6}
                      value={codeSnippet}
                      onChange={(e) => setCodeSnippet(e.target.value)}
                      placeholder="// Paste code from your Lovable or Replit app here..."
                      className="w-full px-4 py-2.5 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-xs font-mono text-[#1C2321] dark:text-white focus:outline-none focus:border-[#1E6B4E]"
                    />
                  </div>
                )}

                {/* Additional Settings */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-[#5C6663] dark:text-[#A3B2AE] font-medium block">App Platform / Stack</label>
                    <select
                      value={appType}
                      onChange={(e) => setAppType(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded text-xs text-[#1C2321] dark:text-white focus:outline-none"
                    >
                      <option value="Lovable / Bolt / Replit MVP">Lovable / Bolt / Replit MVP</option>
                      <option value="Next.js + Firebase / Supabase">Next.js + Firebase / Supabase</option>
                      <option value="React + Express Full-Stack">React + Express Full-Stack</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-[#5C6663] dark:text-[#A3B2AE] font-medium block">Primary Concern</label>
                    <select
                      value={primaryConcern}
                      onChange={(e) => setPrimaryConcern(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded text-xs text-[#1C2321] dark:text-white focus:outline-none"
                    >
                      <option value="Hidden cloud costs & API loops">Hidden cloud costs & API loops</option>
                      <option value="Scale bottlenecks at 100 users">Scale bottlenecks at 100 users</option>
                      <option value="Contractor fix list for agency">Contractor fix list for agency</option>
                    </select>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs rounded flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="btn-primary py-3 px-6 text-sm flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Analyzing Codebase...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Audit Briefing</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Loading Analysis Indicator */}
            {isAnalyzing && (
              <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-8 space-y-6 text-center animate-entrance">
                <RefreshCw className="w-8 h-8 text-[#1E6B4E] animate-spin mx-auto" />
                <div className="space-y-2">
                  <h3 className="text-lg font-serif font-semibold text-[#1C2321] dark:text-white">
                    Running Gemini Pro Code Inspection
                  </h3>
                  <p className="text-sm font-mono text-[#1E6B4E] dark:text-emerald-400">
                    {steps[progressStep]}
                  </p>
                </div>
                <div className="w-full bg-[#E3E1DA] dark:bg-[#2D3835] h-1.5 rounded-full overflow-hidden max-w-md mx-auto">
                  <div
                    className="bg-[#1E6B4E] h-full transition-all duration-500"
                    style={{ width: `${((progressStep + 1) / steps.length) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Audit Results View */}
            {auditResult && !isAnalyzing && (
              <div className="space-y-8 animate-entrance">
                {/* Scorecard Header */}
                <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E3E1DA] dark:border-[#2D3835]">
                    <div>
                      <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                        AUDIT SUMMARY REPORT
                      </span>
                      <h3 className="text-xl font-serif font-semibold text-[#1C2321] dark:text-white mt-1">
                        Code Health &amp; Cost Scorecard
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      {isSaved ? (
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded">
                          <Check className="w-3.5 h-3.5" /> Saved to Vault
                        </span>
                      ) : (
                        <button
                          onClick={handleSaveToVault}
                          className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Save to Vault</span>
                        </button>
                      )}

                      <button
                        onClick={handleExportSpec}
                        className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export Contractor Spec</span>
                      </button>
                    </div>
                  </div>

                  {/* Metrics Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-2">
                      <p className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase">Risk Rating</p>
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-serif font-bold text-[#1C2321] dark:text-white">
                          {auditResult.riskScore}/100
                        </span>
                        <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                          auditResult.riskScore > 65
                            ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                            : auditResult.riskScore > 35
                            ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        }`}>
                          {auditResult.riskScore > 65 ? 'High Risk' : auditResult.riskScore > 35 ? 'Moderate Risk' : 'Low Risk'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-2">
                      <p className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase">Estimated Monthly Cloud Waste</p>
                      <span className="text-4xl font-serif font-bold text-rose-600 dark:text-rose-400">
                        ${auditResult.estimatedMonthlyWaste}/mo
                      </span>
                    </div>
                  </div>

                  {/* Verdict Banner */}
                  <div className="p-4 bg-[#1E6B4E]/10 border border-[#1E6B4E]/30 rounded-[6px] space-y-1">
                    <span className="text-xs font-bold text-[#1E6B4E] uppercase tracking-wider block">VERDICT</span>
                    <p className="text-sm text-[#1C2321] dark:text-white font-medium">
                      {auditResult.overallVerdict}
                    </p>
                  </div>
                </div>

                {/* Section 0: D3 Codebase Architecture Visualizer */}
                <RepoStructureD3Graph
                  auditData={auditResult}
                  repoName={repoUrl}
                  onSelectTask={(fileTarget) => {
                    // Scroll to or highlight matching contractor task
                    const el = document.getElementById(`task-${fileTarget}`);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                />

                {/* Section 1: Money Drains */}
                <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-4">
                  <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                    1. Money Drains (Unthrottled Costs)
                  </span>

                  <div className="space-y-3">
                    {auditResult.moneyDrains?.map((drain: any, idx: number) => (
                      <div key={idx} className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1C2321] dark:text-white">{drain.issue}</p>
                          <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">{drain.estimatedCost}</span>
                        </div>
                        <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE] leading-relaxed">{drain.impact}</p>
                        <p className="text-[11px] font-mono text-[#5C6663] dark:text-[#A3B2AE]">Location: {drain.location}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 2: Scale Ceilings */}
                <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-4">
                  <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                    2. Scale Ceilings (Crash Limits)
                  </span>

                  <div className="space-y-3">
                    {auditResult.scaleCeilings?.map((ceiling: any, idx: number) => (
                      <div key={idx} className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1C2321] dark:text-white">{ceiling.bottleneck}</p>
                          <span className="text-xs text-[#5C6663] font-mono bg-[#E3E1DA]/50 dark:bg-[#2D3835] px-2 py-0.5 rounded">
                            Triggers at: {ceiling.breakdownTrigger}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE]">Fix: {ceiling.plainEnglishFix}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 3: Contractor Action Tasks */}
                <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-4">
                  <span className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                    3. Contractor Action Package
                  </span>

                  <div className="space-y-4">
                    {auditResult.contractorTasks?.map((task: any, idx: number) => (
                      <div
                        key={idx}
                        id={`task-${task.fileTarget}`}
                        className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              task.priority === 'HIGH'
                                ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                                : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                            }`}>
                              {task.priority} PRIORITY
                            </span>
                            <p className="text-sm font-semibold text-[#1C2321] dark:text-white">{task.title}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleCopyTask(`Task: ${task.title}\nTarget File: ${task.fileTarget}\nInstructions: ${task.instructions}`, idx)}
                              className="btn-secondary text-[11px] px-2.5 py-1 flex items-center gap-1 cursor-pointer"
                            >
                              {copiedTaskIdx === idx ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedTaskIdx === idx ? 'Copied' : 'Copy Task'}</span>
                            </button>

                            <button
                              onClick={() => setActiveEmailTask(task)}
                              className="btn-primary text-[11px] px-2.5 py-1 flex items-center gap-1 cursor-pointer"
                            >
                              <Mail className="w-3 h-3" />
                              <span>Email Contractor</span>
                            </button>
                          </div>
                        </div>
                        <p className="text-xs font-mono text-[#1E6B4E] dark:text-emerald-400">Target: {task.fileTarget}</p>
                        <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE] leading-relaxed">{task.instructions}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BRIEFINGS VAULT (HISTORY) */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-4">
              <div>
                <h2 className="text-lg font-serif font-semibold text-[#1C2321] dark:text-white">
                  Briefings Vault
                </h2>
                <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
                  View risk evolution over successive audits or inspect past contractor briefings.
                </p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Vault Sub-view Switcher */}
                <div className="flex items-center bg-[#FAFAF7] dark:bg-[#151A18] p-1 border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px]">
                  <button
                    type="button"
                    onClick={() => setVaultSubView('timeline')}
                    className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer ${
                      vaultSubView === 'timeline'
                        ? 'bg-white dark:bg-[#1E2523] text-[#1E6B4E] font-bold shadow-2xs'
                        : 'text-[#5C6663] dark:text-[#A3B2AE]'
                    }`}
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Timeline Evolution</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVaultSubView('list')}
                    className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer ${
                      vaultSubView === 'list'
                        ? 'bg-white dark:bg-[#1E2523] text-[#1E6B4E] font-bold shadow-2xs'
                        : 'text-[#5C6663] dark:text-[#A3B2AE]'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>List View</span>
                  </button>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5C6663] dark:text-[#A3B2AE]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search repository..."
                    className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] text-xs text-[#1C2321] dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {historyLoading ? (
              <div className="p-8 text-center text-[#5C6663] dark:text-[#A3B2AE] flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span className="text-sm">Loading saved briefings...</span>
              </div>
            ) : briefings.length === 0 ? (
              <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-12 text-center space-y-4">
                <FileText className="w-10 h-10 text-[#5C6663] dark:text-[#A3B2AE] mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-[#1C2321] dark:text-white">No Briefings Saved Yet</h3>
                  <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE]">
                    Run your first audit in the Code Audit Engine tab to save contractor briefings here.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('audit')}
                  className="btn-primary text-xs px-4 py-2 cursor-pointer"
                >
                  Go to Audit Engine
                </button>
              </div>
            ) : vaultSubView === 'timeline' ? (
              /* Timeline Evolution View */
              <BriefingTimelineView
                briefings={briefings.filter(
                  (b) => !searchQuery || b.repoUrl.toLowerCase().includes(searchQuery.toLowerCase())
                )}
                onSelectBriefing={(finding) => {
                  setAuditResult(finding);
                  setActiveTab('audit');
                }}
              />
            ) : (
              /* List View */
              <div className="space-y-4">
                {briefings
                  .filter((b) => !searchQuery || b.repoUrl.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((record, idx) => {
                    const finding = record.findings?.[0] || {};
                    return (
                      <div
                        key={record.id || idx}
                        className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-4 hover:border-[#1E6B4E] transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E3E1DA] dark:border-[#2D3835]">
                          <div>
                            <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE] font-mono">
                              {new Date(record.createdAt).toLocaleDateString()}
                            </span>
                            <h3 className="text-base font-semibold text-[#1C2321] dark:text-white font-mono mt-0.5">
                              {record.repoUrl}
                            </h3>
                          </div>
                          {finding.riskScore !== undefined && (
                            <span className={`text-xs font-bold px-2.5 py-1 rounded w-fit ${
                              finding.riskScore > 65
                                ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                                : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            }`}>
                              Risk Score: {finding.riskScore}/100
                            </span>
                          )}
                        </div>

                        {finding.overallVerdict && (
                          <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE]">
                            {finding.overallVerdict}
                          </p>
                        )}

                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() => {
                              setAuditResult(finding);
                              setActiveTab('audit');
                            }}
                            className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 cursor-pointer"
                          >
                            <span>Open Full Briefing</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COST RISK CALCULATOR */}
        {activeTab === 'calculator' && (
          <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-8">
            <div className="space-y-1 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-4">
              <h2 className="text-lg font-serif font-semibold text-[#1C2321] dark:text-white">
                Interactive Cloud Waste &amp; Fix ROI Calculator
              </h2>
              <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
                Estimate how much unoptimized AI code costs you over 6 months versus fixing it with a contractor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                  Active Monthly Users: {monthlyUsers}
                </label>
                <input
                  type="range"
                  min="50"
                  max="5000"
                  step="50"
                  value={monthlyUsers}
                  onChange={(e) => setMonthlyUsers(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1E6B4E] cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                  Current Monthly Cloud/API Bill ($): ${currentCloudCost}
                </label>
                <input
                  type="range"
                  min="20"
                  max="2000"
                  step="10"
                  value={currentCloudCost}
                  onChange={(e) => setCurrentCloudCost(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1E6B4E] cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
                  Contractor Hourly Rate ($): ${contractorRate}/hr
                </label>
                <input
                  type="range"
                  min="40"
                  max="200"
                  step="5"
                  value={contractorRate}
                  onChange={(e) => setContractorRate(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1E6B4E] cursor-pointer"
                />
              </div>
            </div>

            {/* Calculated Output */}
            {(() => {
              const projectedWaste6Mo = Math.round(currentCloudCost * 0.45 * 6 + (monthlyUsers / 100) * 80);
              const estimatedFixHours = 4;
              const contractorFixCost = estimatedFixHours * contractorRate;
              const netSavings = Math.max(0, projectedWaste6Mo - contractorFixCost);

              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#E3E1DA] dark:border-[#2D3835]">
                  <div className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded space-y-1">
                    <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase">6-Mo Cloud Waste</span>
                    <p className="text-2xl font-serif font-bold text-rose-600 dark:text-rose-400">${projectedWaste6Mo}</p>
                  </div>

                  <div className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded space-y-1">
                    <span className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase">Contractor Fix Cost (~4 hrs)</span>
                    <p className="text-2xl font-serif font-bold text-[#1C2321] dark:text-white">${contractorFixCost}</p>
                  </div>

                  <div className="p-4 bg-[#1E6B4E]/10 border border-[#1E6B4E]/30 rounded space-y-1">
                    <span className="text-xs text-[#1E6B4E] uppercase font-bold">Estimated Net ROI</span>
                    <p className="text-2xl font-serif font-bold text-[#1E6B4E] dark:text-emerald-400">+${netSavings}</p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 4: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] p-6 space-y-6">
            <div className="space-y-1 border-b border-[#E3E1DA] dark:border-[#2D3835] pb-4">
              <h2 className="text-lg font-serif font-semibold text-[#1C2321] dark:text-white">
                Account &amp; Workspace Settings
              </h2>
              <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
                Manage your credentials and preferences.
              </p>
            </div>

            <div className="space-y-4 max-w-md">
              <div className="space-y-1">
                <label className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase font-bold block">Signed In Account</label>
                <p className="text-sm font-semibold text-[#1C2321] dark:text-white">{user.email}</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#5C6663] dark:text-[#A3B2AE] uppercase font-bold block">User ID</label>
                <p className="text-xs font-mono text-[#5C6663] dark:text-[#A3B2AE]">{user.uid}</p>
              </div>

              <div className="pt-4 border-t border-[#E3E1DA] dark:border-[#2D3835]">
                <button
                  onClick={logout}
                  className="btn-secondary text-xs py-2 px-4 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Contractor Email Modal */}
      {activeEmailTask && (
        <ContractorEmailModal
          task={activeEmailTask}
          repoUrl={repoUrl}
          onClose={() => setActiveEmailTask(null)}
        />
      )}
    </div>
  );
}
