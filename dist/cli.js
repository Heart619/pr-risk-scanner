#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.run = run;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const index_1 = require("./index");
const packageJson = JSON.parse((0, node_fs_1.readFileSync)((0, node_path_1.join)(__dirname, '..', 'package.json'), 'utf8'));
function run(argv, env = process.env) {
    try {
        const options = parseArgs(argv, env);
        const files = options.files ?? (0, index_1.getChangedFiles)(options.rootDir, options.base, options.head);
        const report = (0, index_1.scanChangedFiles)({ files, config: (0, index_1.readConfig)(options.rootDir, options.configPath) });
        const rendered = render(report, options.format);
        if (options.output) {
            (0, node_fs_1.writeFileSync)(options.output, rendered);
        }
        else {
            process.stdout.write(rendered);
        }
        if (env.GITHUB_STEP_SUMMARY) {
            (0, node_fs_1.writeFileSync)(env.GITHUB_STEP_SUMMARY, (0, index_1.renderMarkdown)(report), { flag: 'a' });
        }
        return shouldFail(report.summary.riskLevel, options.failOn) ? 1 : 0;
    }
    catch (error) {
        process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
        return 2;
    }
}
function parseArgs(argv, env) {
    const options = {
        rootDir: env.INPUT_PATH || process.cwd(),
        base: env.INPUT_BASE || 'origin/main',
        head: env.INPUT_HEAD || 'HEAD',
        files: env.INPUT_FILES ? splitFiles(env.INPUT_FILES) : undefined,
        configPath: env.INPUT_CONFIG || undefined,
        format: parseFormat(env.INPUT_FORMAT || 'text'),
        failOn: parseFailOn(env.INPUT_FAIL_ON || env['INPUT_FAIL-ON'] || 'high')
    };
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === '--help' || arg === '-h') {
            process.stdout.write(helpText());
            process.exit(0);
        }
        if (arg === '--version' || arg === '-v') {
            process.stdout.write(`${packageJson.version}\n`);
            process.exit(0);
        }
        if (arg === '--base') {
            options.base = readRequiredValue(argv, (index += 1), '--base');
            continue;
        }
        if (arg === '--head') {
            options.head = readRequiredValue(argv, (index += 1), '--head');
            continue;
        }
        if (arg === '--files') {
            options.files = splitFiles(readRequiredValue(argv, (index += 1), '--files'));
            continue;
        }
        if (arg === '--config') {
            options.configPath = readRequiredValue(argv, (index += 1), '--config');
            continue;
        }
        if (arg === '--format') {
            options.format = parseFormat(readRequiredValue(argv, (index += 1), '--format'));
            continue;
        }
        if (arg === '--output') {
            options.output = readRequiredValue(argv, (index += 1), '--output');
            continue;
        }
        if (arg === '--fail-on') {
            options.failOn = parseFailOn(readRequiredValue(argv, (index += 1), '--fail-on'));
            continue;
        }
        if (arg?.startsWith('-')) {
            throw new Error(`Unknown option: ${arg}`);
        }
        options.rootDir = arg ?? options.rootDir;
    }
    return options;
}
function splitFiles(value) {
    return value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
}
function readRequiredValue(argv, index, flag) {
    const value = argv[index];
    if (!value) {
        throw new Error(`Missing value for ${flag}`);
    }
    return value;
}
function parseFormat(value) {
    if (value === 'text' || value === 'json' || value === 'markdown') {
        return value;
    }
    throw new Error(`Unsupported format "${value}". Expected text, json, or markdown.`);
}
function parseFailOn(value) {
    if (value === 'high' || value === 'medium' || value === 'none') {
        return value;
    }
    throw new Error(`Unsupported fail-on value "${value}". Expected high, medium, or none.`);
}
function render(report, format) {
    if (format === 'json') {
        return (0, index_1.renderJson)(report);
    }
    if (format === 'markdown') {
        return (0, index_1.renderMarkdown)(report);
    }
    return (0, index_1.renderText)(report);
}
function shouldFail(riskLevel, failOn) {
    if (failOn === 'none') {
        return false;
    }
    if (failOn === 'high') {
        return riskLevel === 'high';
    }
    return riskLevel === 'high' || riskLevel === 'medium';
}
function helpText() {
    return [
        'Usage: pr-risk-scanner [path] [--base origin/main] [--head HEAD] [--files README.md,package.json] [--config config.json]',
        '',
        'Scores PR risk from changed file paths. It does not inspect file contents.',
        ''
    ].join('\n');
}
if (require.main === module) {
    process.exitCode = run(process.argv.slice(2));
}
