import { Heading } from '@dads-ui/react/heading';
import tokensCss from '@digital-go-jp/design-tokens/dist/tokens.css?raw';

const FAMILIES = [
  { prefix: 'color-primitive-blue-', title: 'Blue（キーカラー）' },
  { prefix: 'color-primitive-light-blue-', title: 'Light Blue' },
  { prefix: 'color-neutral-solid-gray-', title: 'Solid Gray' },
  { prefix: 'color-primitive-red-', title: 'Red（エラー・警告）' },
  { prefix: 'color-primitive-green-', title: 'Green（成功）' },
  { prefix: 'color-primitive-yellow-', title: 'Yellow（フォーカス・注意）' },
] as const;

const tokenEntries = [...tokensCss.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(
  ([, name = '', value = '']) => [name, value] as const,
);

export function TokenSwatchGrid() {
  return (
    <div className="my-6 space-y-8">
      {FAMILIES.map(({ prefix, title }) => {
        const swatches = tokenEntries.filter(([key]) => key.startsWith(prefix));
        if (swatches.length === 0) return null;
        return (
          <section key={prefix} className="space-y-3">
            <Heading level="h3" size={16} className="m-0 text-dads-gray-900">
              {title}
            </Heading>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {swatches.map(([key, value]) => {
                const step = key.slice(prefix.length);
                return (
                  <div
                    key={key}
                    className="overflow-hidden rounded-dads-6 border border-dads-gray-420 bg-dads-white"
                  >
                    <div
                      className="h-12 w-full border-b border-dads-gray-420"
                      style={{ backgroundColor: value }}
                    />
                    <div className="px-2.5 py-2">
                      <div className="font-mono text-sm font-bold text-dads-gray-900">{step}</div>
                      <div className="font-mono text-sm text-dads-gray-700">{value}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
