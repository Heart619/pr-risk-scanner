import type { Report } from './types';

export function renderText(report: Report): string {
  const lines = [
    'PR Risk Scanner',
    `Changed files: ${report.summary.fileCount}`,
    `Risk: ${report.summary.riskLevel}`,
    `Score: ${report.summary.score}`
  ];

  if (report.findings.length > 0) {
    lines.push('', 'Findings:');
    for (const finding of report.findings) {
      lines.push(`- [${finding.severity}] ${finding.ruleId} ${finding.filePath}: ${finding.message}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

export function renderJson(report: Report): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}

export function renderMarkdown(report: Report): string {
  const lines = [
    '# PR Risk Scanner',
    '',
    `- Changed files: ${report.summary.fileCount}`,
    `- Risk: ${report.summary.riskLevel}`,
    `- Score: ${report.summary.score}`,
    ''
  ];

  if (report.findings.length === 0) {
    lines.push('No findings.');
    return `${lines.join('\n')}\n`;
  }

  lines.push('| Severity | Rule | File | Message |', '| --- | --- | --- | --- |');
  for (const finding of report.findings) {
    lines.push(
      `| ${finding.severity} | ${finding.ruleId} | ${finding.filePath} | ${escapeCell(
        finding.message
      )} |`
    );
  }

  return `${lines.join('\n')}\n`;
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|');
}
