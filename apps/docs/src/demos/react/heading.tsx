import { Heading } from '@dads-ui/react/heading';

const headingSizes = [36, 32, 24, 20, 16] as const;

const documentIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM8.5 11v1.5h7V11h-7Zm0 3.5V16h7v-1.5h-7Zm0 3.5v1.5h4.5V18H8.5Z" />
  </svg>
);

export default function HeadingDemo() {
  return (
    <div className="space-y-8">
      <section aria-label="市民講座のご案内" className="space-y-4">
        <h2 className="text-base font-bold text-solid-gray-800">見出しサイズ</h2>
        <div className="space-y-4">
          {headingSizes.map((size) => (
            <Heading key={size} level="h3" size={size}>
              見出し {size}
            </Heading>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-solid-gray-800">装飾バリエーション</h2>
        <div className="space-y-6">
          <Heading level="h3" size={32} chip>
            オンライン申請の手順
          </Heading>
          <Heading level="h3" size={28} rule={4}>
            必要書類の確認
          </Heading>
          <Heading level="h3" size={24} icon={documentIcon}>
            申請書ダウンロード
          </Heading>
          <Heading level="h3" size={32} shoulder="令和八年度">
            市民講座のご案内
          </Heading>
        </div>
      </section>
    </div>
  );
}
