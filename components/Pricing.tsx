'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface PricingProps {
  onSelectTier: (tierName: string) => void;
}

export default function Pricing({ onSelectTier }: PricingProps) {
  const tiers = [
    {
      name: 'Snapshot',
      price: '$49',
      period: 'one-time',
      forWho: 'Best for: getting one straight answer about one app.',
      features: [
        'Full plain-English briefing for 1 repo',
        'Money-drain and scale-ceiling flags with file references',
        'Forwardable contractor brief',
        'One free re-run within 30 days',
      ],
      buttonText: 'Reserve my Snapshot',
      recommended: false,
    },
    {
      name: 'Monitor',
      price: '$199',
      period: '/month',
      forWho: 'Best for: founders shipping new AI-built features every week.',
      features: [
        'Fresh briefing every month, up to 3 repos',
        'Each briefing highlights what changed since the last one',
        'Unlimited on-demand re-runs',
        'Priority email support',
      ],
      buttonText: 'Reserve my Monitor spot',
      recommended: true,
    },
    {
      name: 'Diligence',
      price: '$500',
      period: 'one-time',
      forWho: 'Best for: buying or selling an AI-built app.',
      features: [
        'Deep-dive briefing on 1 repo',
        'Buyer-ready risk summary',
        '30-minute walkthrough call',
        'Two re-runs during negotiation',
      ],
      buttonText: 'Reserve my Diligence report',
      recommended: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 bg-[#FAFAF7] dark:bg-[#151A18] transition-colors">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl sm:text-[30px] font-serif font-semibold text-[#1C2321] dark:text-white leading-[1.2]">
            Pay for answers, not jargon
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`bg-white dark:bg-[#1E2523] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between relative ${
                tier.recommended
                  ? 'border-2 border-[#1E6B4E]'
                  : 'border border-[#E3E1DA] dark:border-[#2D3835]'
              }`}
            >
              {/* Top Recommended Badge */}
              {tier.recommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1E6B4E] text-white text-[12px] font-semibold uppercase tracking-wider px-3 py-0.5 rounded-[4px]">
                  Recommended
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-[#1C2321] dark:text-white">
                    {tier.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-serif font-bold text-[#1C2321] dark:text-white">
                      {tier.price}
                    </span>
                    <span className="text-sm text-[#5C6663] dark:text-[#A3B2AE]">{tier.period}</span>
                  </div>
                  <p className="mt-3 text-sm text-[#5C6663] dark:text-[#A3B2AE] italic">
                    {tier.forWho}
                  </p>
                </div>

                <div className="border-t border-[#E3E1DA] dark:border-[#2D3835] pt-4">
                  <ul className="space-y-3">
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#1C2321] dark:text-[#E3E1DA]">
                        <Check className="w-4 h-4 text-[#1E6B4E] dark:text-emerald-400 shrink-0 mt-0.5 stroke-[2.5]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-8">
                <button
                  onClick={() => onSelectTier(tier.name)}
                  className={`w-full cursor-pointer ${
                    tier.recommended ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {tier.buttonText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
