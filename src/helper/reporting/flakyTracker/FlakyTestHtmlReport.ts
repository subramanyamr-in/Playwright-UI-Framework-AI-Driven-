import type { FlakySummary, TestRun } from './FlakyTestTypes.js';

export class FlakyTestHtmlReport {
  private static escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  private static formatStatusDots(runs: TestRun[]): string {
    if (!runs || runs.length === 0) return '—';
    return runs
      .map((r) => {
        if (r.status === 'passed') return '🟢';
        if (r.status === 'skipped') return '⚪';
        return '🔴';
      })
      .join('');
  }

  public static generate(summary: FlakySummary): string {
    const statCards = `
      <div class="stats">
        <div class="stat-card" style="border-top-color: #f59e0b;">
          <div class="stat-label">Total Tracked</div>
          <div class="stat-value neutral">${summary.totalTests}</div>
        </div>
        <div class="stat-card" style="border-top-color: #22c55e;">
          <div class="stat-label">Stable Tests</div>
          <div class="stat-value green">${summary.stableTests}</div>
        </div>
        <div class="stat-card" style="border-top-color: #ef4444;">
          <div class="stat-label">Flaky Tests</div>
          <div class="stat-value ${summary.flakyTests > 0 ? 'red' : 'green'}">${summary.flakyTests}</div>
        </div>
        <div class="stat-card" style="border-top-color: #dc2626;">
          <div class="stat-label">High Risk</div>
          <div class="stat-value red">${summary.highRisk}</div>
        </div>
        <div class="stat-card" style="border-top-color: #f97316;">
          <div class="stat-label">Medium Risk</div>
          <div class="stat-value orange">${summary.mediumRisk}</div>
        </div>
        <div class="stat-card" style="border-top-color: #eab308;">
          <div class="stat-label">Low Risk</div>
          <div class="stat-value yellow">${summary.lowRisk}</div>
        </div>
      </div>`;

    const tableRows = summary.results
      .map((r) => {
        const recentRunDots = this.formatStatusDots(r.recentRuns);
        const riskClass = r.riskLevel.toLowerCase();
        const isStable = r.riskLevel === 'STABLE';
        const barColor =
          r.riskLevel === 'HIGH'
            ? '#ef4444'
            : r.riskLevel === 'MEDIUM'
              ? '#f97316'
              : r.riskLevel === 'LOW'
                ? '#eab308'
                : '#22c55e';

        const titleEscaped = this.escapeHtml(r.testTitle);
        const fileEscaped = this.escapeHtml(r.testFile);
        const errorHtml = r.lastError
          ? `<div class="error-box" title="${this.escapeHtml(r.lastError)}">${this.escapeHtml(r.lastError)}</div>`
          : '';

        return `
        <tr class="test-row ${isStable ? 'stable-row' : ''}" data-risk="${r.riskLevel}">
          <td>
            <div class="test-name">${titleEscaped}</div>
            <div class="test-file">${fileEscaped}</div>
            ${errorHtml}
          </td>
          <td class="center">
            <span class="badge badge-${riskClass}">${r.riskLevel}</span>
          </td>
          <td class="center">
            <div class="rate-bar-wrap">
              <div class="rate-bar" style="width:${Math.round(r.flakyRate * 100)}%;background:${barColor}"></div>
            </div>
            <div class="rate-label">${r.flakyRateLabel}</div>
          </td>
          <td class="center">${r.flakyCount} / ${r.totalRuns}</td>
          <td class="center recent-dots">${recentRunDots}</td>
          <td class="center date-cell">${new Date(r.lastSeen).toLocaleString()}</td>
        </tr>`;
      })
      .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Flaky Test Execution Report</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      min-height: 100vh;
      padding: 24px;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    /* ── Card Container ── */
    .card {
      background: #1e293b;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
      border: 1px solid #334155;
    }

    /* ── Header ── */
    h1 {
      color: #f59e0b;
      font-size: 26px;
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .sub-heading {
      color: #94a3b8;
      font-size: 13px;
      margin-bottom: 16px;
    }
    .generated {
      font-size: 12px;
      color: #64748b;
      margin-top: 4px;
    }

    /* ── Stats ── */
    .stats {
      display: flex;
      gap: 14px;
      margin: 20px 0;
      flex-wrap: wrap;
    }
    .stat-card {
      background: #0f172a;
      border-radius: 10px;
      padding: 16px 20px;
      flex: 1;
      min-width: 130px;
      border: 1px solid #334155;
      border-top: 3px solid #e2e8f0;
    }
    .stat-label {
      font-size: 11px;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: .5px;
      margin-bottom: 6px;
      font-weight: 600;
    }
    .stat-value { font-size: 30px; font-weight: 700; }
    .stat-value.green   { color: #22c55e; }
    .stat-value.red     { color: #ef4444; }
    .stat-value.orange  { color: #f97316; }
    .stat-value.yellow  { color: #eab308; }
    .stat-value.neutral { color: #f59e0b; }

    /* ── Filters ── */
    .filters {
      margin: 20px 0 16px;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }
    .filter-label { font-size: 13px; color: #94a3b8; margin-right: 4px; font-weight: 600; }
    .filter-btn {
      padding: 6px 16px;
      border-radius: 20px;
      border: 1.5px solid #334155;
      background: #0f172a;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all .15s;
      color: #cbd5e1;
    }
    .filter-btn:hover, .filter-btn.active {
      background: #f59e0b;
      color: #0f172a;
      border-color: #f59e0b;
    }
    .search-box {
      margin-left: auto;
      padding: 6px 14px;
      border-radius: 20px;
      border: 1.5px solid #334155;
      background: #0f172a;
      color: #f8fafc;
      font-size: 13px;
      outline: none;
      width: 240px;
    }
    .search-box:focus { border-color: #f59e0b; }

    /* ── Table ── */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
      background: #1e293b;
    }
    thead { background: #334155; }
    thead th {
      color: #cbd5e1;
      text-align: left;
      padding: 12px 16px;
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: .4px;
    }
    thead th.center { text-align: center; }

    tbody tr { border-bottom: 1px solid #334155; transition: background .1s; }
    tbody tr:hover { background: #26334d; }
    tbody tr.stable-row { opacity: 0.8; }
    tbody td { padding: 14px 16px; font-size: 13px; vertical-align: top; }
    td.center { text-align: center; vertical-align: middle; }

    .test-name { font-weight: 600; color: #f8fafc; margin-bottom: 2px; }
    .test-file { font-size: 11px; color: #94a3b8; font-family: monospace; margin-bottom: 4px; }
    .error-box {
      background: #450a0a;
      border: 1px solid #991b1b;
      color: #fca5a5;
      padding: 8px 12px;
      border-radius: 6px;
      font-family: monospace;
      font-size: 12px;
      margin-top: 6px;
      white-space: pre-wrap;
      max-width: 500px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* ── Badges ── */
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .4px;
    }
    .badge-high   { background: #450a0a; color: #fca5a5; border: 1px solid #991b1b; }
    .badge-medium { background: #431407; color: #fdba74; border: 1px solid #c2410c; }
    .badge-low    { background: #422006; color: #fef08a; border: 1px solid #ca8a04; }
    .badge-stable { background: #052e16; color: #86efac; border: 1px solid #16a34a; }

    /* ── Rate bar ── */
    .rate-bar-wrap {
      width: 80px;
      height: 6px;
      background: #334155;
      border-radius: 3px;
      margin: 0 auto 4px;
      overflow: hidden;
    }
    .rate-bar { height: 100%; border-radius: 3px; min-width: 2px; }
    .rate-label { font-size: 12px; font-weight: 700; color: #cbd5e1; }

    /* ── Recent dots ── */
    .recent-dots { font-size: 16px; letter-spacing: 3px; }

    .date-cell { font-size: 12px; color: #94a3b8; white-space: nowrap; }

    /* ── No data ── */
    .no-flaky { text-align: center; color: #22c55e; padding: 48px; font-size: 18px; font-weight: 600; }

    /* ── Hidden row ── */
    .hidden { display: none !important; }
  </style>
</head>
<body>

<div class="container">
  <div class="card">
    <h1>⚠️ Flaky Test Execution Report</h1>
    <p class="sub-heading">Tracks tests that fail intermittently and pass on retry — automatically across execution runs.</p>
    <div class="generated">Generated on: ${summary.generatedAt} &nbsp;|&nbsp; ${summary.totalTests} tests tracked</div>

    ${statCards}

    <div class="filters">
      <span class="filter-label">Filter:</span>
      <button class="filter-btn active" onclick="filterRisk('ALL', event)">All</button>
      <button class="filter-btn" onclick="filterRisk('HIGH', event)">🔴 High Risk</button>
      <button class="filter-btn" onclick="filterRisk('MEDIUM', event)">🟠 Medium Risk</button>
      <button class="filter-btn" onclick="filterRisk('LOW', event)">🟡 Low Risk</button>
      <button class="filter-btn" onclick="filterRisk('STABLE', event)">🟢 Stable Only</button>
      <input class="search-box" type="text" placeholder="Search test title…" oninput="searchTests(this.value)"/>
    </div>

    ${
      summary.results.length === 0
        ? '<div class="no-flaky">🎉 No flaky tests detected in this execution run!</div>'
        : `
    <table id="mainTable">
      <thead>
        <tr>
          <th>Test Title</th>
          <th class="center">Risk</th>
          <th class="center">Flaky Rate</th>
          <th class="center">Flaky / Total</th>
          <th class="center">Recent Runs</th>
          <th class="center">Last Seen</th>
        </tr>
      </thead>
      <tbody id="tableBody">
        ${tableRows}
      </tbody>
    </table>`
    }
  </div>
</div>

<script>
  let currentRisk = 'ALL';
  let currentSearch = '';

  function filterRisk(risk, evt) {
    currentRisk = risk;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (evt && evt.target) evt.target.classList.add('active');
    applyFilters();
  }

  function searchTests(query) {
    currentSearch = query.toLowerCase();
    applyFilters();
  }

  function applyFilters() {
    document.querySelectorAll('#tableBody .test-row').forEach(row => {
      const risk      = row.getAttribute('data-risk');
      const titleEl   = row.querySelector('.test-name');
      const title     = titleEl ? titleEl.textContent.toLowerCase() : '';
      const riskMatch = currentRisk === 'ALL' || risk === currentRisk;
      const textMatch = title.includes(currentSearch);
      row.classList.toggle('hidden', !(riskMatch && textMatch));
    });
  }
</script>

</body>
</html>`;
  }
}
