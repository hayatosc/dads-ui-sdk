import { Disclosure } from '@dads-ui/react/disclosure';
import { Tab } from '@dads-ui/react/tab';
import { siteUrl } from '../../../../scripts/site';
import { packageManagerPreference, usePreference, type PackageManager } from '../lib/preferences';
import { CopyButton } from './copy-button';

const CLI_PACKAGE = '@dads-ui/cli@latest';

function runner(pm: PackageManager): string {
  switch (pm) {
    case 'pnpm':
      return 'pnpm dlx';
    case 'npm':
      return 'npx';
    case 'bun':
      return 'bunx';
    case 'yarn':
      return 'yarn dlx';
  }
}

function buildCommand(pm: PackageManager, args: string): string {
  return `${runner(pm)} ${CLI_PACKAGE} ${args}`;
}

/**
 * `id` adds a component; `init` sets a project up (theme, test config, `dads.json`); `args`
 * shows any other `dads` command.
 */
export type InstallCommandProps = { id: string } | { init: true } | { args: string };

const MANAGERS: readonly PackageManager[] = ['pnpm', 'npm', 'bun', 'yarn'];

function CommandLine({ command, subject }: { command: string; subject: string }) {
  return (
    <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-4 bg-solid-gray-50 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3">
      <pre
        tabIndex={0}
        className="m-0 min-w-0 flex-1 overflow-x-auto font-mono text-mono-14N-150 text-solid-gray-900 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2"
      >
        <code>{command}</code>
      </pre>
      <div className="flex justify-end">
        <CopyButton text={command} subject={subject} />
      </div>
    </div>
  );
}

export function InstallCommand(props: InstallCommandProps) {
  const args = 'init' in props ? 'init' : 'id' in props ? `add ${props.id}` : props.args;
  const [manager, setManager] = usePreference(packageManagerPreference);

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
        items={MANAGERS.map((pm) => ({
          value: pm,
          label: pm,
          panel: <CommandLine command={buildCommand(pm, args)} subject={`${pm} のコマンド`} />,
        }))}
      />
      {'id' in props ? <ShadcnCommands id={props.id} manager={manager} /> : null}
    </div>
  );
}

function ShadcnCommands({ id, manager }: { id: string; manager: PackageManager }) {
  const react = `${runner(manager)} shadcn@latest add ${siteUrl}/r/shadcn/react/${id}.json`;
  const vue = `${runner(manager)} shadcn-vue@latest add ${siteUrl}/r/shadcn/vue/${id}.json`;
  return (
    <Disclosure summary="shadcn CLI で追加する">
      <div className="space-y-3 text-std-16N-170 text-solid-gray-800">
        <p>
          {
            'shadcn/ui や shadcn-vue を導入済みのプロジェクトでは、それぞれの CLI でも追加できます。契約テストは付きません。詳しくは'
          }
          <a href="/docs/shadcn" className="text-blue-1000 underline underline-offset-3">
            shadcn CLI で使う
          </a>
          {'を参照してください。'}
        </p>
        <p className="text-std-16B-170">React（shadcn）</p>
        <CommandLine command={react} subject="shadcn のコマンド" />
        <p className="text-std-16B-170">Vue（shadcn-vue）</p>
        <CommandLine command={vue} subject="shadcn-vue のコマンド" />
      </div>
    </Disclosure>
  );
}
