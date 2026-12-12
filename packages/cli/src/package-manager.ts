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
const saveFlags: Partial<Record<Agent, { exact: string; dev: string; quiet?: string[] }>> = {
  npm: { exact: '-E', dev: '-D', quiet: ['--no-audit', '--no-fund'] },
  pnpm: { exact: '-E', dev: '-D' },
  'pnpm@6': { exact: '-E', dev: '-D' },
  yarn: { exact: '-E', dev: '-D' },
  'yarn@berry': { exact: '-E', dev: '-D' },
  bun: { exact: '--exact', dev: '--dev' },
};

export function installCommand(agent: Agent, specs: readonly string[], dev: boolean) {
  const flags = saveFlags[agent];
  const command =
    flags &&
    resolveCommand(agent, 'add', [
      flags.exact,
      ...(dev ? [flags.dev] : []),
      ...(flags.quiet ?? []),
      ...specs,
    ]);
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

export interface PackageSet {
  runtime: readonly string[];
  dev: readonly string[];
}

/**
 * Installs runtime packages, then dev packages. A failure names the commands still to run,
 * because the files that need the packages are already in place.
 */
export function installPackages(cwd: string, agent: Agent, { runtime, dev }: PackageSet) {
  const commands = [
    ...(runtime.length ? [installCommand(agent, runtime, false)] : []),
    ...(dev.length ? [installCommand(agent, dev, true)] : []),
  ];
  for (const [step, { command, args }] of commands.entries()) {
    // Windows resolves package manager shims (npm.cmd) only through a shell; specs are exact `name@semver` (schema.ts).
    const result = spawnSync(command, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    if (result.error || result.status !== 0) {
      const reason = result.error ? result.error.message : `exit code ${result.status}`;
      const remaining = commands
        .slice(step)
        .map((rest) => `  ${[rest.command, ...rest.args].join(' ')}`)
        .join('\n');
      throw new Error(
        `Installing packages failed (${reason}). The files are in place; finish with:\n${remaining}`,
        { cause: result.error },
      );
    }
  }
}
