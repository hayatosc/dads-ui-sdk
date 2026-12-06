import { Tab } from '@dads-ui/react/tab';
import { useState } from 'react';
import { CopyButton } from './copy-button';

type PackageManager = 'pnpm' | 'npm' | 'bun' | 'yarn';

const CLI_PACKAGE = '@dads-ui/cli';

function buildCommand(pm: PackageManager, args: string): string {
  switch (pm) {
    case 'pnpm':
      return `pnpm dlx ${CLI_PACKAGE} ${args}`;
    case 'npm':
      return `npx ${CLI_PACKAGE} ${args}`;
    case 'bun':
      return `bunx ${CLI_PACKAGE} ${args}`;
    case 'yarn':
      return `yarn dlx ${CLI_PACKAGE} ${args}`;
  }
}

/** `id` adds a component; `init` sets a project up (theme, test config, `dads.json`). */
export type InstallCommandProps = { id: string } | { init: true };

const MANAGERS: readonly PackageManager[] = ['pnpm', 'npm', 'bun', 'yarn'];

export function InstallCommand(props: InstallCommandProps) {
  const args = 'init' in props ? 'init' : `add ${props.id}`;
  const [manager, setManager] = useState<PackageManager>('pnpm');

  return (
    <div className="my-4 space-y-3">
      <Tab
        mode="application"
        label="パッケージマネージャ別コマンド"
        value={manager}
        onValueChange={(next) => {
          if (next === 'pnpm' || next === 'npm' || next === 'bun' || next === 'yarn') {
            setManager(next);
          }
        }}
        items={MANAGERS.map((pm) => {
          const command = buildCommand(pm, args);
          return {
            value: pm,
            label: pm,
            panel: (
              <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-dads-4 bg-dads-gray-50 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3">
                <pre
                  tabIndex={0}
                  className="m-0 min-w-0 flex-1 overflow-x-auto font-mono text-dads-14/dads-150 text-dads-gray-900 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2"
                >
                  <code>{command}</code>
                </pre>
                <div className="flex justify-end">
                  <CopyButton text={command} subject={`${pm} のインストールコマンド`} />
                </div>
              </div>
            ),
          };
        })}
      />
    </div>
  );
}
