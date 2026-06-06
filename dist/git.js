"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChangedFiles = getChangedFiles;
const node_child_process_1 = require("node:child_process");
function getChangedFiles(rootDir, base, head) {
    const range = `${base}...${head}`;
    const output = (0, node_child_process_1.execFileSync)('git', ['diff', '--name-only', '--diff-filter=ACMRT', range], {
        cwd: rootDir,
        encoding: 'utf8'
    });
    return output.split(/\r?\n/).filter(Boolean);
}
