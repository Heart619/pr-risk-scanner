"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readConfig = readConfig;
exports.emptyConfig = emptyConfig;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
function readConfig(rootDir, configPath) {
    const resolvedPath = (0, node_path_1.resolve)(rootDir, configPath ?? 'pr-risk-scanner.config.json');
    if (!(0, node_fs_1.existsSync)(resolvedPath)) {
        return emptyConfig();
    }
    const parsed = JSON.parse((0, node_fs_1.readFileSync)(resolvedPath, 'utf8'));
    return {
        highRiskPrefixes: stringArray(parsed.highRiskPrefixes),
        ignorePrefixes: stringArray(parsed.ignorePrefixes)
    };
}
function emptyConfig() {
    return {
        highRiskPrefixes: [],
        ignorePrefixes: []
    };
}
function stringArray(value) {
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
}
