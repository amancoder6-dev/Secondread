# Secondread Product Requirements Document (PRD)

## Vision
Secondread gives non-technical founders complete financial visibility and architectural control over AI-generated codebases. We turn chaotic, AI-written repositories into plain-English briefings that identify hidden cloud money drains, scale ceilings, and exact contractor fix instructions.

## Target User & Problem
- **Target User**: Non-technical founders, micro-SaaS creators, and product owners who built V1 using AI coding tools (Lovable, Replit, Bolt, Cursor).
- **Core Problem**: AI code generators prioritize instant speed over efficiency, frequently leaving behind unthrottled API loops, unindexed queries, and hardcoded secrets that cause surprise $1,000+ monthly cloud bills or total crashes under traffic spikes. Founders lack developer jargon to diagnose or fix these issues.

## Hero Feature
**Plain-English AI Code Audit Generator**: A server-side intelligence engine that analyzes repository URLs or raw code bundles, normalizes findings into a strict 3-tier risk framework (Money Drains, Scale Ceilings, Contractor Fix List), and calculates estimated monthly financial exposure.

## MVP Scope (Max 5 Features)
1. **Live Repo & Snippet Code Analyzer** (Hero Feature - server-side Gemini 3.1 Pro analysis)
2. **Founder Risk Scorecard** (Plain-English cost risk score, estimated monthly waste, priority badges)
3. **Contractor Action Specification** (File-by-file fix instructions phrased in clear non-technical language)
4. **Audit History Vault** (Firestore-persisted saved briefings per authenticated user)
5. **Interactive Cost & Value Calculator** (Estimates ROI of contractor fixes vs cloud waste)

## Success Criteria
- Submitting a repo URL or code file delivers a complete, structured audit briefing in < 15 seconds.
- Zero raw model outputs displayed; 100% schema-normalized output.
- All report history saved securely to Firestore under the user's authenticated account.
