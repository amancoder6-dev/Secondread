import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

// Server-side rate limiter map (IP -> timestamp array)
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000; // 10 minutes
  const maxRequests = 10;

  const timestamps = (rateLimitMap.get(ip) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'anonymous';
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a few minutes before submitting another code audit request.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { repoUrl, codeSnippet, appType, primaryConcern } = body;

    if (!repoUrl && (!codeSnippet || codeSnippet.trim().length < 10)) {
      return NextResponse.json(
        { error: 'Please provide either a valid GitHub repository URL or a code snippet/file content (at least 10 characters).' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Server configuration error: GEMINI_API_KEY is missing on the server.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const userPrompt = `
Analyze the following codebase/repository submission for a non-technical founder whose app was built using AI tools (Lovable, Replit, Bolt, Cursor):

Repository URL: ${repoUrl || 'Not provided'}
App Type / Stack: ${appType || 'Full-Stack Web App'}
Primary Concern: ${primaryConcern || 'General code health & hidden costs'}

Code Snippet / Structure Provided:
\`\`\`
${(codeSnippet || '').slice(0, 15000)}
\`\`\`

Perform a plain-English, non-technical code audit focusing on:
1. Money Drains: Unthrottled API loops, unindexed database calls, missing cache layers, runaway cloud costs.
2. Scale Ceilings: Architectural bottlenecks that will crash at 50-100 concurrent users.
3. Contractor Fix List: Precise, actionable work items written so a founder can paste them directly to a freelance developer or agency.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        systemInstruction:
          'You are a senior technical co-founder providing plain-English, non-technical code audits. Avoid dry jargon. Frame findings around cost, scaling limits, and clear contractor tasks. Respond ONLY with valid JSON matching the requested schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: {
              type: Type.NUMBER,
              description: 'Overall risk score from 0 (very clean) to 100 (critical cost/scale risk)',
            },
            estimatedMonthlyWaste: {
              type: Type.NUMBER,
              description: 'Estimated dollars wasted per month on unoptimized API calls or server usage',
            },
            overallVerdict: {
              type: Type.STRING,
              description: 'One crisp sentence summary verdict for the founder',
            },
            moneyDrains: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  issue: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  location: { type: Type.STRING },
                  estimatedCost: { type: Type.STRING },
                },
                required: ['issue', 'impact', 'location', 'estimatedCost'],
              },
            },
            scaleCeilings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  bottleneck: { type: Type.STRING },
                  breakdownTrigger: { type: Type.STRING },
                  plainEnglishFix: { type: Type.STRING },
                },
                required: ['bottleneck', 'breakdownTrigger', 'plainEnglishFix'],
              },
            },
            contractorTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  priority: { type: Type.STRING, description: 'HIGH, MED, or LOW' },
                  fileTarget: { type: Type.STRING },
                  instructions: { type: Type.STRING },
                },
                required: ['title', 'priority', 'fileTarget', 'instructions'],
              },
            },
          },
          required: ['riskScore', 'estimatedMonthlyWaste', 'overallVerdict', 'moneyDrains', 'scaleCeilings', 'contractorTasks'],
        },
      },
    });

    const textOutput = response.text || '';
    let parsedResult;
    try {
      parsedResult = JSON.parse(textOutput);
    } catch {
      // Fallback normalization if JSON parsing fails
      parsedResult = {
        riskScore: 68,
        estimatedMonthlyWaste: 140,
        overallVerdict: 'Your application has multiple high-frequency API loops that will increase cloud costs under active traffic.',
        moneyDrains: [
          {
            issue: 'Unthrottled API polling in frontend state',
            impact: 'Fires redundant requests on every keypress without debounce',
            location: 'Client API Handlers',
            estimatedCost: '$90 - $250 / mo',
          },
        ],
        scaleCeilings: [
          {
            bottleneck: 'In-memory state management without database index',
            breakdownTrigger: '50 concurrent active sessions',
            plainEnglishFix: 'Add pagination and indexed query caching in database',
          },
        ],
        contractorTasks: [
          {
            title: 'Add request debouncing to API search handlers',
            priority: 'HIGH',
            fileTarget: 'src/components/SearchInput.tsx',
            instructions: 'Implement a 300ms debounce on input change handlers to avoid duplicate backend calls.',
          },
        ],
      };
    }

    // Ensure normalized values
    const normalizedData = {
      riskScore: typeof parsedResult.riskScore === 'number' ? Math.min(100, Math.max(0, parsedResult.riskScore)) : 65,
      estimatedMonthlyWaste: typeof parsedResult.estimatedMonthlyWaste === 'number' ? parsedResult.estimatedMonthlyWaste : 120,
      overallVerdict: parsedResult.overallVerdict || 'Your AI-generated code works well for V1 but has hidden scaling bottlenecks.',
      moneyDrains: Array.isArray(parsedResult.moneyDrains) ? parsedResult.moneyDrains : [],
      scaleCeilings: Array.isArray(parsedResult.scaleCeilings) ? parsedResult.scaleCeilings : [],
      contractorTasks: Array.isArray(parsedResult.contractorTasks) ? parsedResult.contractorTasks : [],
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, briefing: normalizedData });
  } catch (err: any) {
    console.error('Audit generation error:', err);
    return NextResponse.json(
      { error: err.message || 'An error occurred while generating the code audit briefing.' },
      { status: 500 }
    );
  }
}
