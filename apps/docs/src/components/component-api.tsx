import { Tab } from '@dads-ui/react/tab';
import { Table } from '@dads-ui/react/table';
import { createContext, useContext } from 'react';
import type { FrameworkApiReference } from '../lib/api-types';
import { repoUrl } from '../../../../scripts/site';
import { importLine } from '../lib/api-import';
import { labelCode } from '../lib/code-label';
import { frameworkPreference, usePreference, type Framework } from '../lib/preferences';
import { CopyButton } from './copy-button';

export const ComponentApiContext = createContext<
  { react?: FrameworkApiReference; vue?: FrameworkApiReference } | undefined
>(undefined);

const subheadingClass = 'm-0 text-std-16B-170 text-solid-gray-900';

function FrameworkApiPanel({ id, api }: { id: string; api: FrameworkApiReference }) {
  const imports = importLine(id, api.exports);
  const defaults = api.components.flatMap((component) =>
    component.defaults.map((entry) => ({ component: component.name, ...entry })),
  );
  return (
    <div className="space-y-5 py-4">
      <div className="space-y-2">
        <p className={subheadingClass}>インポート</p>
        <div
          data-docs-code=""
          className="flex items-start justify-between gap-2 rounded-6 border border-solid-gray-420 bg-solid-gray-50"
        >
          <pre
            tabIndex={0}
            role="region"
            aria-label="インポート文"
            className="m-0 min-w-0 flex-1 overflow-x-auto p-3 font-mono text-sm"
          >
            <code>{imports}</code>
          </pre>
          <div className="shrink-0 p-2">
            <CopyButton text={imports} subject="インポート文" />
          </div>
        </div>
      </div>

      {defaults.length > 0 && (
        <div className="space-y-2">
          <p className={subheadingClass}>既定値</p>
          <div
            tabIndex={0}
            role="region"
            aria-label="既定値の表"
            className="overflow-x-auto focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2"
          >
            <Table size="dense" cellBorder="bottom" className="w-full">
              <thead>
                <tr>
                  <th scope="col">コンポーネント</th>
                  <th scope="col">プロパティ</th>
                  <th scope="col">既定値</th>
                </tr>
              </thead>
              <tbody>
                {defaults.map((entry) => (
                  <tr key={`${entry.component}-${entry.name}`}>
                    <td>{entry.component}</td>
                    <td>
                      <code className="font-mono text-sm">{entry.name}</code>
                    </td>
                    <td>
                      <code className="font-mono text-sm">{entry.value}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      )}

      {api.typesHtml && (
        <div className="space-y-2">
          <p className={subheadingClass}>型定義</p>
          <div
            data-docs-code=""
            className="overflow-hidden rounded-6 border border-solid-gray-420 bg-solid-gray-50 [&_pre]:max-h-120"
            dangerouslySetInnerHTML={{ __html: labelCode(api.typesHtml, '型定義') }}
          />
        </div>
      )}

      <p className="m-0 text-sm text-solid-gray-700">
        ソース：
        {api.sources.map((path, index) => (
          <span key={path}>
            {index > 0 && '、'}
            <a
              href={`${repoUrl}/blob/main/${path}`}
              className="font-mono text-blue-1000 underline decoration-1 underline-offset-3 hover:text-blue-900 hover:decoration-3 focus-visible:rounded-4 focus-visible:bg-yellow-300 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2"
            >
              {path.split('/').pop()}
            </a>
          </span>
        ))}
      </p>
    </div>
  );
}

/** Exports, defaults and prop types of the page's component, for the framework the reader chose. */
export function ComponentApi({ id }: { id: string }) {
  const api = useContext(ComponentApiContext);
  const [framework, setFramework] = usePreference(frameworkPreference);
  if (!api) return null;
  const items = (['react', 'vue'] as const).flatMap((value) => {
    const entry = api[value];
    return entry
      ? [
          {
            value,
            label: value === 'react' ? 'React' : 'Vue',
            panel: <FrameworkApiPanel id={id} api={entry} />,
          },
        ]
      : [];
  });
  if (items.length === 0) return null;
  const selected: Framework = items.some((item) => item.value === framework)
    ? framework
    : (items[0]?.value ?? 'react');
  return (
    <Tab
      mode="application"
      label="API のフレームワーク"
      value={selected}
      onValueChange={(next) => {
        if (next === 'react' || next === 'vue') setFramework(next);
      }}
      items={items}
    />
  );
}
