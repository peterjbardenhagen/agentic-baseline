// Counts proof points from the repository at build time, so homepage figures never drift from the source.
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();

/** @param {string} dir @param {string} ext @returns {number} */
function countFiles(dir, ext) {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir, { withFileTypes: true }).reduce((n, e) => {
    const full = join(dir, e.name);
    if (e.isDirectory()) return n + countFiles(full, ext);
    return n + (e.name.endsWith(ext) && e.name !== 'README.md' ? 1 : 0);
  }, 0);
}

/** @param {string} dir @returns {number} */
function countDirs(dir) {
  return existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).length : 0;
}

const workflowsDir = join(root, '.github/workflows');
const adapterDirs = ['.claude', '.cursor', '.windsurf', '.kiro', '.roo', '.kilo', '.opencode', '.goose', '.junie', '.qwen', '.devin', '.factory', '.augment', '.continue', '.openhands', '.tabnine', '.commandcode', '.hermes'];

/** @type {{ docs: number, skills: number, adapters: number, workflows: number }} */
export const repoStats = {
  docs: countFiles(join(root, 'docs'), '.md'),
  skills: countDirs(join(root, 'agents/skills')),
  adapters: adapterDirs.filter((d) => existsSync(join(root, d))).length + (existsSync(join(root, '.github/copilot-instructions.md')) ? 1 : 0),
  workflows: existsSync(workflowsDir) ? readdirSync(workflowsDir).filter((f) => /\.ya?ml$/.test(f)).length : 0,
};
