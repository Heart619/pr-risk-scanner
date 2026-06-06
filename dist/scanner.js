"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanChangedFiles = scanChangedFiles;
const config_1 = require("./config");
const lockfiles = new Set([
    'bun.lockb',
    'Cargo.lock',
    'go.sum',
    'package-lock.json',
    'pnpm-lock.yaml',
    'poetry.lock',
    'yarn.lock'
]);
const manifests = new Set([
    'build.gradle',
    'Cargo.toml',
    'go.mod',
    'package.json',
    'pom.xml',
    'pyproject.toml',
    'requirements.txt'
]);
function scanChangedFiles(options) {
    const config = options.config ?? (0, config_1.emptyConfig)();
    const files = normalizeFiles(options.files).filter((filePath) => !matchesPrefix(filePath, config.ignorePrefixes));
    const findings = files.flatMap((filePath) => findingsForFile(filePath, config));
    if (files.length > 0 && findings.length === 0 && files.every(isDocumentationPath)) {
        findings.push({
            ruleId: 'docs-only-change',
            severity: 'low',
            message: 'PR only changes documentation paths.',
            filePath: files[0] ?? ''
        });
    }
    const score = scoreFindings(findings);
    return {
        files,
        findings,
        summary: {
            fileCount: files.length,
            score,
            riskLevel: riskLevel(score)
        }
    };
}
function normalizeFiles(files) {
    return [...new Set(files.map((file) => file.replace(/\\/g, '/').trim()).filter(Boolean))].sort();
}
function findingsForFile(filePath, config) {
    const findings = [];
    const basename = filePath.split('/').at(-1) ?? filePath;
    if (matchesPrefix(filePath, config.highRiskPrefixes)) {
        findings.push(finding('configured-high-risk-path', 'high', 'Path matches configured high-risk prefix.', filePath));
    }
    if (filePath.startsWith('.github/workflows/')) {
        findings.push(finding('workflow-change', 'high', 'Workflow changes can alter CI permissions or release behavior.', filePath));
    }
    if (filePath.startsWith('migrations/') || filePath.includes('/migrations/')) {
        findings.push(finding('migration-change', 'high', 'Database migration changes need rollback and deploy-order review.', filePath));
    }
    if (isInfrastructurePath(filePath)) {
        findings.push(finding('infrastructure-change', 'high', 'Infrastructure changes can affect runtime environments.', filePath));
    }
    if (isAuthOrSecurityPath(filePath)) {
        findings.push(finding('auth-security-change', 'high', 'Auth or security-sensitive code changed.', filePath));
    }
    if (lockfiles.has(basename)) {
        findings.push(finding('lockfile-change', 'medium', 'Lockfile changes should match dependency intent.', filePath));
    }
    if (manifests.has(basename)) {
        findings.push(finding('dependency-manifest-change', 'medium', 'Dependency manifest changes can affect install or build behavior.', filePath));
    }
    if (basename === 'Dockerfile' || filePath.endsWith('docker-compose.yml') || filePath.endsWith('docker-compose.yaml')) {
        findings.push(finding('container-change', 'medium', 'Container build or runtime configuration changed.', filePath));
    }
    return findings;
}
function matchesPrefix(filePath, prefixes) {
    return prefixes.some((prefix) => filePath.startsWith(prefix));
}
function finding(ruleId, severity, message, filePath) {
    return { ruleId, severity, message, filePath };
}
function isInfrastructurePath(filePath) {
    return (filePath.startsWith('infra/') ||
        filePath.startsWith('terraform/') ||
        filePath.startsWith('k8s/') ||
        filePath.startsWith('helm/'));
}
function isAuthOrSecurityPath(filePath) {
    return (filePath.startsWith('auth/') ||
        filePath.startsWith('security/') ||
        filePath.includes('/auth/') ||
        filePath.includes('/security/'));
}
function isDocumentationPath(filePath) {
    const basename = filePath.split('/').at(-1)?.toLowerCase() ?? '';
    return filePath.startsWith('docs/') || basename.endsWith('.md') || basename.endsWith('.mdx') || basename === 'readme';
}
function scoreFindings(findings) {
    const score = findings.reduce((total, finding) => {
        if (finding.severity === 'high') {
            return total + 50;
        }
        if (finding.severity === 'medium') {
            return total + 20;
        }
        return total + 5;
    }, 0);
    return Math.min(score, 100);
}
function riskLevel(score) {
    if (score >= 50) {
        return 'high';
    }
    if (score >= 20) {
        return 'medium';
    }
    return 'low';
}
