import { List } from '@dads-ui/react/list';
import catalog from '../../../../packages/core/catalog.json';

export function ComponentAccessibility({ id }: { id: string }) {
  const entry = catalog.components.find((component) => component.id === id);
  if (!entry) return null;
  return (
    <div className="space-y-3">
      <p className="my-3 max-w-[70ch] text-std-16N-170 text-solid-gray-800">
        このコンポーネントが満たす振る舞いと、使うときに確かめたい項目です（原文は英語）。
      </p>
      <p lang="en" className="my-3 max-w-[70ch] text-std-16N-170 text-solid-gray-800">
        {entry.behavior}
      </p>
      <List spacing={4} lang="en" className="my-3 text-solid-gray-800">
        {entry.verify.map((item) => (
          <li key={item} className="leading-170">
            {item}
          </li>
        ))}
      </List>
    </div>
  );
}
