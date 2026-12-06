import { Divider } from '@dads-ui/react/divider';

const dividerColors = [
  { value: 'solid-gray-420', label: '薄いグレー' },
  { value: 'solid-gray-536', label: '濃いグレー' },
  { value: 'black', label: 'ブラック' },
] as const;

export default function DividerDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-base font-bold text-solid-gray-800">カラー</h2>
        <div className="space-y-4">
          {dividerColors.map((color) => (
            <div key={color.value} className="space-y-1">
              <p className="text-sm text-solid-gray-700">{color.label}</p>
              <Divider color={color.value} />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-solid-gray-800">太さと破線</h2>
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-sm text-solid-gray-700">実線・太さ 2px</p>
            <Divider lineStyle="solid" width={2} />
          </div>
          <div className="space-y-1">
            <p className="text-sm text-solid-gray-700">実線・太さ 4px</p>
            <Divider lineStyle="solid" width={4} />
          </div>
          <div className="space-y-1">
            <p className="text-sm text-solid-gray-700">破線</p>
            <Divider lineStyle="dashed" />
          </div>
        </div>
      </section>
    </div>
  );
}
