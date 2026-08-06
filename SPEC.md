# Secondread Hero Feature Specification (SPEC.md)

## Feature: Plain-English AI Code Audit Generator

### User Story
As a non-technical founder who built an app using AI, I want to paste my GitHub repository link or sample application files so that I can instantly get a plain-English report showing what is leaking money, what will break at 100 users, and what to hand a contractor to fix it.

### Acceptance Criteria
1. **Input Handling**: Accepts a GitHub repository URL or direct code files/snippets with client-side length and type validation.
2. **Server Security & Execution**: Calls server-side Next.js route `/api/audit/generate` using `@google/genai` SDK with `gemini-3.1-pro-preview`.
3. **Schema Normalization**: Output strictly parses into:
   - `riskScore`: Number (0-100)
   - `estimatedMonthlyWaste`: Number ($)
   - `overallVerdict`: Single summary sentence
   - `moneyDrains`: Array of `{ issue: string, impact: string, location: string, estimatedCost: string }`
   - `scaleCeilings`: Array of `{ bottleneck: string, breakdownTrigger: string, plainEnglishFix: string }`
   - `contractorTasks`: Array of `{ title: string, priority: 'HIGH' | 'MED' | 'LOW', fileTarget: string, instructions: string }`
4. **Persistence & Access Control**: Audit report is automatically saved to Firestore under `users/{userId}/briefings/{briefingId}`. Verified against the user's Auth token.
5. **Error & Edge States**:
   - Empty/malformed inputs show inline validation warnings.
   - API failures or timeouts show a retry prompt without losing user input.
   - Designed loading state with animated progress indicators.

### Technical Notes
- **Model**: `gemini-3.1-pro-preview` configured with JSON schema response.
- **Secrets**: `GEMINI_API_KEY` accessed exclusively server-side.
- **Rate Limit**: Max 5 audits per 10 minutes per IP/User to protect API quotas.
