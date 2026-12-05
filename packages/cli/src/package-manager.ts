import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { detect, getUserAgent, resolveCommand, type Agent } from 'package-manager-detector';

export type { Agent };

/** The project's package manager, else the one running the CLI, else npm. */
export async function detectPackageManager(cwd: string): Promise<Agent> {
  return (await detect({ cwd }))?.agent ?? getUserAgent() ?? 'npm';
}

// Registry items pin exact versions; keep them exact instead of widening to a caret range.
const saveFlags: Partial<Record<Agent, { exact: string; dev: string }>> = {
  npm: { exact: '-E', dev: '-D' },
  pnpm: { exact: '-E', dev: '-D' },
  'pnpm@6': { exact: '-E', dev: '-D' },
  yarn: { exact: '-E', dev: '-D' },
  'yarn@berry': { exact: '-E', dev: '-D' },
  bun: { exact: '--exact', dev: '--dev' },
};

export function installCommand(agent: Agent, specs: readonly string[], dev: boolean) {
  const flags = saveFlags[agent];
  const command =
    flags && resolveCommand(agent, 'add', [flags.exact, ...(dev ? [flags.dev] : []), ...specs]);
  if (!command)
    throw new Error(`dads cannot install packages with ${agent}. Install: ${specs.join(' ')}`);
  return command;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function packageName(spec: string) {
  return spec.slice(0, spec.lastIndexOf('@'));
}

/** Specs whose package the project's package.json does not list yet. */
export function missingPackages(cwd: string, specs: Iterable<string>) {
  const manifestPath = join(cwd, 'package.json');
  if (!existsSync(manifestPath)) throw new Error('package.json not found');
  const manifest: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const listed = new Set<string>();
  if (isRecord(manifest))
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies'] as const) {
      const entries = manifest[field];
      if (isRecord(entries)) for (const name of Object.keys(entries)) listed.add(name);
    }
  return [...new Set(specs)].filter((spec) => !listed.has(packageName(spec))).sort();
}

export function installPackages(cwd: string, agent: Agent, specs: readonly string[], dev: boolean) {
  if (!specs.length) return;
  const { command, args } = installCommand(agent, specs, dev);
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`${command} ${args.join(' ')} exited with ${result.status}`);
}
