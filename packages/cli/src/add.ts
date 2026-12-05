import { readConfig } from './config.ts';
import { planInstall, writePlan } from './install.ts';
import { detectPackageManager, installPackages, missingPackages } from './package-manager.ts';
import { registryClient, resolveItems } from './registry-client.ts';

export interface AddOptions {
  cwd: string;
  names: readonly string[];
  overwrite?: boolean;
  install?: boolean;
  /** Asked when files of requested items differ from the registry and `overwrite` is unset. */
  confirmOverwrite?: (paths: readonly string[]) => Promise<boolean>;
  log?: (message: string) => void;
}

export async function add({
  cwd,
  names,
  overwrite = false,
  install = true,
  confirmOverwrite,
  log = console.log,
}: AddOptions) {
  if (!names.length) throw new Error('Name at least one component, e.g. `dads add button`');
  const config = readConfig(cwd);
  const client = registryClient(config.registry, config.framework, cwd);
  const items = await resolveItems(client, names);
  const plan = planInstall(cwd, config.components, items, new Set(names));

  let replace = overwrite;
  const conflicts = plan.filter((file) => file.state === 'conflict' && file.requested);
  if (conflicts.length && !replace && confirmOverwrite)
    replace = await confirmOverwrite(conflicts.map((file) => file.path));
  const { written, kept } = writePlan(plan, replace);

  for (const file of written) log(`  wrote ${file.path}`);
  for (const file of kept) log(`  kept your edited ${file.path}`);
  if (!written.length) log('  nothing to write; files already match the registry');

  const runtime = missingPackages(
    cwd,
    items.flatMap((item) => item.dependencies),
  );
  const dev = missingPackages(
    cwd,
    items.flatMap((item) => item.devDependencies),
  ).filter((spec) => !runtime.includes(spec));
  if (install) {
    const manager = await detectPackageManager(cwd);
    installPackages(cwd, manager, runtime, false);
    installPackages(cwd, manager, dev, true);
  } else if (runtime.length || dev.length) {
    log(
      `Install these packages yourself:\n  ${[...runtime, ...dev.map((spec) => `${spec} (dev)`)].join('\n  ')}`,
    );
  }
  return { items: items.map((item) => item.name), written, kept, runtime, dev };
}
