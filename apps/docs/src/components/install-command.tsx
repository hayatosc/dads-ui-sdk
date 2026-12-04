import { Button } from '@dads-ui/react/button';
import { Tab } from '@dads-ui/react/tab';
import { useEffect, useState } from 'react';
import { CopyButton } from './copy-button';

type PackageManager = 'pnpm' | 'npm' | 'bun' | 'yarn';
type Framework = 'react' | 'vue';

function buildCommand(
  pm: PackageManager,
  framework: Framework,
  origin: string,
  id: string,
): string {
  const url = framework === 'react' ? `${origin}/r/${id}.json` : `${origin}/r/vue/${id}.json`;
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

export function InstallCommand({ id }: InstallCommandProps) {
  const [framework, setFramework] = useState<Framework>('react');
  const [origin, setOrigin] = useState('https://dads-ui.example.com');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const managers: readonly PackageManager[] = ['pnpm', 'npm', 'bun', 'yarn'];

  return (
    <div className="my-4">
      <div className="mb-2 flex items-center gap-2" role="group" aria-label="CLI フレームワーク">
        <Button
          variant={framework === 'react' ? 'solid-fill' : 'outline'}
          size="xs"
          aria-pressed={framework === 'react'}
          onClick={() => setFramework('react')}
        >
          React (shadcn)
        </Button>
        <Button
          variant={framework === 'vue' ? 'solid-fill' : 'outline'}
          size="xs"
          aria-pressed={framework === 'vue'}
          onClick={() => setFramework('vue')}
        >
          Vue (shadcn-vue)
        </Button>
      </div>
      <Tab
        mode="application"
        label="パッケージマネージャ別コマンド"
        defaultValue="pnpm"
        items={managers.map((pm) => {
          const command = buildCommand(pm, framework, origin, id);
          return {
            value: pm,
            label: pm,
            panel: (
              <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-md bg-dads-gray-50 px-3.5 py-2.5 sm:flex-row sm:items-center sm:gap-3">
                <pre
                  tabIndex={0}
                  className="m-0 min-w-0 flex-1 overflow-x-auto font-mono text-sm text-dads-gray-900 focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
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
