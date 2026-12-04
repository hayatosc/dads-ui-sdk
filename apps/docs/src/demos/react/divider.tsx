import { Divider } from '@dads-ui/react/divider';

const dividerColors = [
  { value: 'solid-gray-420', label: 'solid-gray-420' },
  { value: 'solid-gray-536', label: 'solid-gray-536' },
  { value: 'black', label: 'black' },
] as const;

const dividerWidths = [1, 2, 3, 4] as const;

export default function DividerDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">実線</h2>
        {dividerColors.map((color) => (
          <div key={`solid-${color.value}`} className="space-y-3">
            <h3 className="text-sm font-bold text-dads-gray-700">{color.label}</h3>
            {dividerWidths.map((width) => (
              <div key={`solid-${color.value}-${width}`} className="space-y-1">
                <p className="text-sm text-dads-gray-700">太さ {width}px</p>
                <Divider color={color.value} lineStyle="solid" width={width} />
              </div>
            ))}
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">破線</h2>
        {dividerColors.map((color) => (
          <div key={`dashed-${color.value}`} className="space-y-3">
            <h3 className="text-sm font-bold text-dads-gray-700">{color.label}</h3>
            {dividerWidths.map((width) => (
              <div key={`dashed-${color.value}-${width}`} className="space-y-1">
                <p className="text-sm text-dads-gray-700">太さ {width}px</p>
                <Divider color={color.value} lineStyle="dashed" width={width} />
              </div>
            ))}
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">装飾用と文章間の区切り</h2>
        <div className="space-y-4">
          <p>午前中は総合窓口にて転入・転出届および各種証明書の発行手続きを受け付けています。</p>
          <Divider />
          <p>
            午後は予約制の個別相談を実施しています。下の区切り線は支援技術に読み上げられない装飾用です。
          </p>
          <Divider decorative color="solid-gray-536" lineStyle="dashed" width={2} />
          <p>相談の予約は前営業日の 16:00 までにお申し込みください。</p>
        </div>
      </section>
    </div>
  );
}
