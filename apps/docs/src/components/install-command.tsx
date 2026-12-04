import { Tab } from '@dads-ui/react/tab';
import { useState } from 'react';
import { CopyButton } from './copy-button';

type PackageManager = 'pnpm' | 'npm' | 'bun' | 'yarn';
type Framework = 'react' | 'vue';

const REGISTRY_ORIGIN = 'https://dads-ui.example.com';

function buildCommand(pm: PackageManager, framework: Framework, id: string): string {
  const url =
    framework === 'react'
      ? `${REGISTRY_ORIGIN}/r/${id}.json`
      : `${REGISTRY_ORIGIN}/r/vue/${id}.json`;
  const cli = framework === 'react' ? 'shadcn@latest' : 'shadcn-vue@latest';
  switch (pm) {
    case 'pnpm':
      return `pnpm dlx ${cli} add ${url}`;
    case 'npm':
      return `npx ${cli} add ${url}`;
    case 'bun':
      return `bunx --bun ${cli} add ${url}`;
    case 'yarn':
      return `yarn dlx ${cli} add ${url}`;
  }
}

export interface InstallCommandProps {
  id: string;
}

const MANAGERS: readonly PackageManager[] = ['pnpm', 'npm', 'bun', 'yarn'];

const frameworkButtonActiveClass =
  'min-h-9 rounded-md border border-dads-gray-420 bg-dads-white px-3 text-sm font-bold text-dads-gray-900 transition-colors focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2';

const frameworkButtonIdleClass =
  'min-h-9 rounded-md border border-transparent bg-transparent px-3 text-sm font-normal text-dads-gray-700 transition-colors hover:text-dads-gray-900 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2';

export function InstallCommand({ id }: InstallCommandProps) {
  const [framework, setFramework] = useState<Framework>('react');
  const [manager, setManager] = useState<PackageManager>('pnpm');

  return (
    <div className="my-4 space-y-3">
      <div
        className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-dads-gray-420 bg-dads-gray-50 p-1"
        role="group"
        aria-label="CLI フレームワーク"
      >
        <button
          type="button"
          aria-pressed={framework === 'react'}
          onClick={() => setFramework('react')}
          className={
            framework === 'react' ? frameworkButtonActiveClass : frameworkButtonIdleClass
          }
        >
          React (shadcn)
        </button>
        <button
          type="button"
          aria-pressed={framework === 'vue'}
          onClick={() => setFramework('vue')}
          className={framework === 'vue' ? frameworkButtonActiveClass : frameworkButtonIdleClass}
        >
          Vue (shadcn-vue)
        </button>
      </div>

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
          const command = buildCommand(pm, framework, id);
          return {
            value: pm,
            label: pm,
            panel: (
              <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-sm bg-dads-gray-50 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3">
                <pre
                  tabIndex={0}
                  className="m-0 min-w-0 flex-1 overflow-x-auto font-mono text-sm/normal text-dads-gray-900 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2"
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
