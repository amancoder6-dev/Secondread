/**
 * Utility to generate and trigger a high-quality, professional printable document
 * designed for board members, technical co-founders, and freelance contractors.
 */

interface AuditBriefingPDFData {
  repoUrl?: string;
  userEmail?: string;
  auditResult: {
    riskScore: number;
    estimatedMonthlyWaste: number;
    overallVerdict: string;
    moneyDrains?: Array<{
      issue: string;
      impact: string;
      location: string;
      estimatedCost: string;
    }>;
    scaleCeilings?: Array<{
      bottleneck: string;
      breakdownTrigger: string;
      plainEnglishFix: string;
    }>;
    contractorTasks?: Array<{
      title: string;
      priority: string;
      fileTarget: string;
      instructions: string;
    }>;
  };
}

export function exportBriefingPDF({ repoUrl, userEmail, auditResult }: AuditBriefingPDFData) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to export the PDF briefing document.');
    return;
  }

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const targetApp = repoUrl || 'AI-Generated Codebase Submission';

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Secondread - Executive Code Audit Briefing</title>
  <style>
    @media print {
      @page {
        size: letter;
        margin: 0.6in;
      }
      body {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1C2321;
      background-color: #FFFFFF;
      margin: 0;
      padding: 24px;
      line-height: 1.5;
    }

    .header-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #1E6B4E;
      padding-bottom: 16px;
      margin-bottom: 24px;
    }

    .brand-logo {
      font-size: 22px;
      font-weight: 700;
      color: #1E6B4E;
      letter-spacing: -0.5px;
    }

    .meta-pills {
      font-size: 11px;
      color: #5C6663;
      text-align: right;
    }

    .report-title {
      font-size: 20px;
      font-weight: 700;
      margin-top: 0;
      margin-bottom: 4px;
    }

    .scorecard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }

    .card {
      border: 1px solid #E3E1DA;
      border-radius: 6px;
      padding: 16px;
      background-color: #FAFAF7;
    }

    .card-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #5C6663;
      margin-bottom: 6px;
    }

    .metric-huge {
      font-size: 32px;
      font-weight: 800;
      line-height: 1;
    }

    .badge-high {
      background-color: #FFE4E6;
      color: #E11D48;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .badge-med {
      background-color: #FEF3C7;
      color: #D97706;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .verdict-box {
      background-color: #ECFDF5;
      border: 1px solid #A7F3D0;
      border-radius: 6px;
      padding: 14px;
      margin-bottom: 24px;
    }

    .verdict-title {
      font-size: 11px;
      font-weight: 700;
      color: #065F46;
      text-transform: uppercase;
    }

    .verdict-text {
      font-size: 13px;
      color: #064E3B;
      font-weight: 600;
      margin-top: 4px;
    }

    section {
      margin-bottom: 24px;
    }

    section h2 {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      color: #1C2321;
      border-bottom: 1px solid #E3E1DA;
      padding-bottom: 6px;
      margin-bottom: 12px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }

    th, td {
      border: 1px solid #E3E1DA;
      padding: 8px 10px;
      text-align: left;
      vertical-align: top;
    }

    th {
      background-color: #F3F4F6;
      font-weight: 700;
      color: #374151;
      font-size: 11px;
      text-transform: uppercase;
    }

    .mono {
      font-family: monospace;
      font-size: 11px;
    }

    .task-card {
      border: 1px solid #E3E1DA;
      border-radius: 6px;
      padding: 12px;
      margin-bottom: 10px;
      background-color: #FAFAF7;
    }

    .footer {
      margin-top: 40px;
      border-top: 1px solid #E3E1DA;
      padding-top: 12px;
      font-size: 10px;
      color: #9CA3AF;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="header-banner">
    <div>
      <div class="brand-logo">SECONDREAD</div>
      <div class="report-title">Executive Code Audit &amp; Contractor Specification</div>
    </div>
    <div class="meta-pills">
      <div><strong>Target Repo:</strong> ${targetApp}</div>
      <div><strong>Date Generated:</strong> ${currentDate}</div>
      <div><strong>Audited By:</strong> ${userEmail || 'Secondread AI Engine'}</div>
    </div>
  </div>

  <div class="scorecard-grid">
    <div class="card">
      <div class="card-label">Risk Rating Score</div>
      <div style="display: flex; align-items: baseline; gap: 10px;">
        <span class="metric-huge">${auditResult.riskScore}/100</span>
        <span class="${auditResult.riskScore > 65 ? 'badge-high' : 'badge-med'}">
          ${auditResult.riskScore > 65 ? 'High Risk' : 'Moderate Risk'}
        </span>
      </div>
    </div>

    <div class="card">
      <div class="card-label">Estimated Monthly Cloud Waste</div>
      <div class="metric-huge" style="color: #E11D48;">$${auditResult.estimatedMonthlyWaste}/mo</div>
    </div>
  </div>

  <div class="verdict-box">
    <div class="verdict-title">Executive Verdict</div>
    <div class="verdict-text">${auditResult.overallVerdict}</div>
  </div>

  <section>
    <h2>1. Money Drains (Unthrottled API &amp; Database Costs)</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 25%;">Issue</th>
          <th style="width: 25%;">Target Location</th>
          <th style="width: 35%;">Impact</th>
          <th style="width: 15%;">Est. Cost</th>
        </tr>
      </thead>
      <tbody>
        ${(auditResult.moneyDrains || []).map((drain) => `
          <tr>
            <td><strong>${drain.issue}</strong></td>
            <td class="mono">${drain.location}</td>
            <td>${drain.impact}</td>
            <td class="mono" style="color: #E11D48; font-weight: bold;">${drain.estimatedCost}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </section>

  <section>
    <h2>2. Scale Ceilings (Concurrency &amp; Crash Limits)</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 30%;">Bottleneck</th>
          <th style="width: 25%;">Breakdown Trigger</th>
          <th style="width: 45%;">Plain-English Fix</th>
        </tr>
      </thead>
      <tbody>
        ${(auditResult.scaleCeilings || []).map((ceiling) => `
          <tr>
            <td><strong>${ceiling.bottleneck}</strong></td>
            <td class="mono">${ceiling.breakdownTrigger}</td>
            <td>${ceiling.plainEnglishFix}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </section>

  <section>
    <h2>3. Contractor Action Work Items</h2>
    ${(auditResult.contractorTasks || []).map((task, idx) => `
      <div class="task-card">
        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
          <strong>Task #${idx + 1}: ${task.title}</strong>
          <span class="${task.priority === 'HIGH' ? 'badge-high' : 'badge-med'}">${task.priority} PRIORITY</span>
        </div>
        <div class="mono" style="color: #1E6B4E; margin-bottom: 6px;">Target File: ${task.fileTarget}</div>
        <div style="font-size: 11px; color: #374151;">${task.instructions}</div>
      </div>
    `).join('')}
  </section>

  <div class="footer">
    <div>Generated automatically by Secondread - Executive Code Visibility Engine</div>
    <div>Page 1 of 1</div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 500);
    };
  </script>
</body>
</html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
