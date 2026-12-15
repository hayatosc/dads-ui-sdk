import { readConfig, type DadsConfig } from './config.ts';
import { planInstall, writePlan, type PlannedFile } from './install.ts';
import { detectPackageManager, installPackages, missingPackages } from './package-manager.ts';
import { assertKnownItems, registryClient, resolveItems } from './registry-client.ts';

export interface AddOptions {
  cwd: string;
  names: readonly string[];
  /** Adds every component in the registry, in addition to `names`. */
  all?: boolean;
  overwrite?: boolean;
  install?: boolean;
  /** Prints what would change without writing files or installing packages. */
  dryRun?: boolean;
  /** Asked when files of requested items differ from the registry and `overwrite` is unset. */
  confirmOverwrite?: (paths: readonly string[]) => Promise<boolean>;
  log?: (message: string) => void;
}

export interface CopyOptions {
  cwd: string;
  config: DadsConfig;
  names: readonly string[];
  /**
   * Whether the user asked for these items. Edited files of requested items need consent to be
   * replaced; edited files of anything else are kept as the user's customisation.
   */
  requested: boolean;
  overwrite?: boolean;
  dryRun?: boolean;
  confirmOverwrite?: ((paths: readonly string[]) => Promise<boolean>) | undefined;
  log: (message: string) => void;
}

function report(log: (message: string) => void, heading: string, files: readonly PlannedFile[]) {
  if (!files.length) return;
  log(`${heading} ${files.length} ${files.length === 1 ? 'file' : 'files'}:`);
  for (const file of files) log(`  ${file.path}`);
}

/** Resolves items with their dependencies and copies their files, all or nothing. */
export async function copyItems({
  cwd,
  config,
  names,
  requested,
  overwrite = false,
  dryRun = false,
  confirmOverwrite,
  log,
}: CopyOptions) {
  const client = registryClient(config.registry, config.framework, cwd);
  const index = await client.index();
  assertKnownItems(index, names);
  const items = await resolveItems(client, names);
  const plan = planInstall(cwd, config.components, items, new Set(requested ? names : []));
  const runtime = missingPackages(
    cwd,
    items.flatMap((item) => item.dependencies),
  );
  const dev = missingPackages(
    cwd,
    items.flatMap((item) => item.devDependencies),
  ).filter((spec) => !runtime.includes(spec));
  const packages = { index, runtime, dev };

  const created = plan.filter((file) => file.state === 'create');
  const conflicts = plan.filter((file) => file.state === 'conflict');
  const unchanged = plan.filter((file) => file.state === 'unchanged');
  if (dryRun) {
    report(log, 'Would create', created);
    report(
      log,
      overwrite ? 'Would replace' : 'Would ask before replacing your edited',
      conflicts.filter((file) => file.requested || overwrite),
    );
    report(
      log,
      'Would keep your edited',
      conflicts.filter((file) => !file.requested && !overwrite),
    );
    if (unchanged.length) log(`${unchanged.length} files already match the registry.`);
    return { items, written: [], kept: [], ...packages };
  }

  let replace = overwrite;
  const asked = conflicts.filter((file) => file.requested);
  if (asked.length && !replace && confirmOverwrite)
    replace = await confirmOverwrite(asked.map((file) => file.path));
  // The question lists only the requested files, so a yes does not cover the dependencies.
  const { written, kept } = writePlan(plan, replace, overwrite);

  report(
    log,
    'Created',
    written.filter((file) => file.state === 'create'),
  );
  report(
    log,
    'Replaced',
    written.filter((file) => file.state === 'conflict'),
  );
  report(log, 'Kept your edited', kept);
  if (!written.length) log('Nothing to write; the files already match the registry.');
  return { items, written, kept, ...packages };
}

export async function add({
  cwd,
  names,
  all = false,
  overwrite = false,
  install = true,
  dryRun = false,
  confirmOverwrite,
  log = console.log,
}: AddOptions) {
  if (!names.length && !all)
    throw new Error('Name at least one component, e.g. `dads add button`, or pass --all');
  const config = readConfig(cwd);
  const requested = all
    ? [
        ...new Set([
          ...names,
          ...(await registryClient(config.registry, config.framework, cwd).index()).items
            .filter((item) => item.kind === 'component')
            .map((item) => item.name),
        ]),
      ]
    : names;
  const result = await copyItems({
    cwd,
    config,
    names: requested,
    requested: true,
    overwrite,
    dryRun,
    confirmOverwrite,
    log,
  });
  const { runtime, dev } = result;
  if (runtime.length || dev.length) {
    if (install && !dryRun) installPackages(cwd, await detectPackageManager(cwd), result);
    else
      log(
        `${dryRun ? 'Would install' : 'Install these packages yourself'}:\n  ${[...runtime, ...dev.map((spec) => `${spec} (dev)`)].join('\n  ')}`,
      );
  }
  return {
    items: result.items.map((item) => item.name),
    written: result.written,
    kept: result.kept,
    runtime,
    dev,
  };
}
