'use client';

import React, { useState } from 'react';
import { Mail, Copy, Check, X, Send, ExternalLink } from 'lucide-react';

interface ContractorTask {
  title: string;
  priority: string;
  fileTarget: string;
  instructions: string;
}

interface ContractorEmailModalProps {
  task: ContractorTask;
  repoUrl?: string;
  onClose: () => void;
}

export default function ContractorEmailModal({
  task,
  repoUrl,
  onClose,
}: ContractorEmailModalProps) {
  const [contractorEmail, setContractorEmail] = useState('');
  const [contractorName, setContractorName] = useState('Developer');
  const [copied, setCopied] = useState(false);

  const subject = `[Secondread Fix Task] ${task.priority} Priority: ${task.title}`;
  const bodyText = `Hi ${contractorName || 'Developer'},

I ran an executive code audit on our codebase (${repoUrl || 'our application'}). 
Please implement the following task to resolve a code/cost issue:

--------------------------------------------------
TASK: ${task.title}
PRIORITY: ${task.priority}
TARGET FILE: ${task.fileTarget}
--------------------------------------------------

INSTRUCTIONS:
${task.instructions}

Please let me know your estimated timeline and hours required to complete this task.

Best regards,`;

  const mailtoUrl = `mailto:${encodeURIComponent(contractorEmail)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(bodyText)}`;

  const handleOpenMailClient = () => {
    window.location.href = mailtoUrl;
  };

  const handleCopyBody = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${bodyText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-entrance">
      <div className="bg-white dark:bg-[#1E2523] border border-[#E3E1DA] dark:border-[#2D3835] rounded-[8px] max-w-lg w-full p-6 space-y-6 shadow-xl relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E3E1DA] dark:border-[#2D3835] pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#1E6B4E]/10 flex items-center justify-center text-[#1E6B4E]">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-serif font-semibold text-[#1C2321] dark:text-white">
                Email Action Task to Contractor
              </h3>
              <p className="text-xs text-[#5C6663] dark:text-[#A3B2AE]">
                Pre-filled professional email template for your freelance developer.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-[#5C6663] hover:text-[#1C2321] dark:hover:text-white p-1 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input Fields */}
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-medium text-[#5C6663] dark:text-[#A3B2AE] block">
                Contractor Email (Optional)
              </label>
              <input
                type="email"
                value={contractorEmail}
                onChange={(e) => setContractorEmail(e.target.value)}
                placeholder="developer@agency.com"
                className="w-full px-3 py-2 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded text-xs text-[#1C2321] dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-medium text-[#5C6663] dark:text-[#A3B2AE] block">
                Contractor Name
              </label>
              <input
                type="text"
                value={contractorName}
                onChange={(e) => setContractorName(e.target.value)}
                placeholder="Alex"
                className="w-full px-3 py-2 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded text-xs text-[#1C2321] dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Email Preview */}
          <div className="space-y-1">
            <label className="font-bold text-[#5C6663] dark:text-[#A3B2AE] uppercase tracking-wider block">
              Pre-filled Email Body
            </label>
            <textarea
              readOnly
              rows={8}
              value={bodyText}
              className="w-full px-3 py-2 bg-[#FAFAF7] dark:bg-[#151A18] border border-[#E3E1DA] dark:border-[#2D3835] rounded text-xs font-mono text-[#1C2321] dark:text-white focus:outline-none cursor-default"
            />
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E3E1DA] dark:border-[#2D3835]">
          <button
            type="button"
            onClick={handleCopyBody}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Email Text'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenMailClient}
            className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Open Mail Client</span>
          </button>
        </div>
      </div>
    </div>
  );
}
