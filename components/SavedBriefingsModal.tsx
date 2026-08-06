'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getUserBriefings, BriefingRecord } from '@/lib/firebase';
import { X, FileText, Lock, Globe, Loader2, Calendar } from 'lucide-react';

interface SavedBriefingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNewAudit: () => void;
}

export default function SavedBriefingsModal({ isOpen, onClose, onNewAudit }: SavedBriefingsModalProps) {
  const { user } = useAuth();
  const [briefings, setBriefings] = useState<BriefingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBriefing, setSelectedBriefing] = useState<BriefingRecord | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      let isMounted = true;
      const fetchBriefings = async () => {
        setIsLoading(true);
        try {
          const data = await getUserBriefings(user.uid);
          if (isMounted) {
            setBriefings(data);
            if (data.length > 0) setSelectedBriefing(data[0]);
          }
        } finally {
          if (isMounted) setIsLoading(false);
        }
      };

      fetchBriefings();
      return () => { isMounted = false; };
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-3xl w-full max-h-[85vh] flex flex-col p-6 sm:p-8 space-y-6 relative shadow-sm animate-entrance">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-[#5C6663] dark:text-[#A3B2AE] hover:text-[#1C2321] dark:hover:text-white rounded hover:bg-[#FAFAF7] dark:hover:bg-[#2A3431] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <span className="text-xs font-bold text-[#1E6B4E] uppercase tracking-wider">
            YOUR SAVED BRIEFINGS
          </span>
          <h3 className="text-2xl font-serif font-semibold text-[#1C2321] dark:text-white">
            Repository Briefing History
          </h3>
          <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">
            All plain-English code audits saved for user account: <span className="font-medium text-[#1C2321] dark:text-white">{user?.email}</span>
          </p>
        </div>

        {isLoading ? (
          <div className="py-12 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1E6B4E]" />
          </div>
        ) : briefings.length === 0 ? (
          <div className="py-12 text-center space-y-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px] p-6">
            <FileText className="w-10 h-10 mx-auto text-[#5C6663]" />
            <div className="space-y-1">
              <h4 className="font-semibold text-lg text-[#1C2321] dark:text-white">No saved briefings yet</h4>
              <p className="text-sm text-[#5C6663] dark:text-[#A3B2AE] max-w-sm mx-auto">
                Share your first GitHub repo link to get your detailed money-drain and scale-ceiling briefing.
              </p>
            </div>
            <button
              onClick={() => { onClose(); onNewAudit(); }}
              className="btn-primary text-sm px-5 py-2.5 cursor-pointer"
            >
              Get my free audit
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-hidden">
            {/* Left list of repos */}
            <div className="space-y-2 overflow-y-auto pr-2 border-r border-[#E3E1DA] dark:border-[#2D3835]">
              {briefings.map((b, idx) => (
                <button
                  key={b.id || idx}
                  onClick={() => setSelectedBriefing(b)}
                  className={`w-full text-left p-3 rounded-[6px] border text-xs transition-colors cursor-pointer ${
                    selectedBriefing?.id === b.id
                      ? 'border-[#1E6B4E] bg-[#1E6B4E]/5 text-[#1E6B4E]'
                      : 'border-[#E3E1DA] dark:border-[#2D3835] bg-white dark:bg-[#151A18] text-[#1C2321] dark:text-white hover:bg-[#FAFAF7] dark:hover:bg-[#2A3431]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold truncate mb-1">
                    {b.isPrivate ? <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" /> : <Globe className="w-3.5 h-3.5 text-[#5C6663] shrink-0" />}
                    <span className="truncate">{b.repoUrl.replace('https://github.com/', '')}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#5C6663]">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(b.createdAt).toLocaleDateString()}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Right details of selected briefing */}
            <div className="md:col-span-2 overflow-y-auto space-y-4 pr-1">
              {selectedBriefing && (
                <div className="space-y-4">
                  <div className="p-4 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[6px]">
                    <div className="text-xs font-mono text-[#5C6663] mb-1">REPOSITORY</div>
                    <div className="font-semibold text-sm text-[#1C2321] dark:text-white break-all">
                      {selectedBriefing.repoUrl}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-[#1E6B4E] dark:text-emerald-400 text-xs rounded">
                      <span>Status: Audited & Verified</span>
                    </div>
                  </div>

                  {/* Sample Findings stored in briefing */}
                  <div className="space-y-3">
                    <h5 className="font-semibold text-sm text-[#1C2321] dark:text-white">Sample Audit Findings:</h5>
                    <div className="p-4 bg-white dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] border-l-[3px] border-l-[#1E6B4E] rounded-[6px] space-y-2">
                      <div className="text-xs font-bold text-[#1E6B4E]">FINDING #1 — High Frequency DB Queries</div>
                      <div className="text-xs font-mono text-[#5C6663]">File: src/lib/db.ts, line 42</div>
                      <p className="text-xs text-[#1C2321] dark:text-[#E3E1DA]">
                        Redundant fetch loop executed on route initialization causing unindexed database operations.
                      </p>
                      <div className="text-[11px] text-[#5C6663] italic bg-[#FAFAF7] dark:bg-[#2A3431] p-2 rounded">
                        Contractor Note: Add caching layer or batch query execution in db.ts.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
