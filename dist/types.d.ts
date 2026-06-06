export type Severity = 'low' | 'medium' | 'high';
export type RiskLevel = Severity;
export type OutputFormat = 'text' | 'json' | 'markdown';
export type FailOn = 'medium' | 'high' | 'none';
export interface ScanOptions {
    files: string[];
    config?: ScannerConfig;
}
export interface ScannerConfig {
    highRiskPrefixes: string[];
    ignorePrefixes: string[];
}
export interface Finding {
    ruleId: string;
    severity: Severity;
    message: string;
    filePath: string;
}
export interface Summary {
    fileCount: number;
    score: number;
    riskLevel: RiskLevel;
}
export interface Report {
    summary: Summary;
    files: string[];
    findings: Finding[];
}
