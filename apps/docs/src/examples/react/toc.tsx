import { Toc } from '@dads-ui/react/toc';

const sections = [
  {
    targetId: 'application',
    label: '申し込み方法',
    items: [{ targetId: 'documents', label: '必要書類' }],
  },
  { targetId: 'contact', label: '問い合わせ先' },
];

export default function TocExample() {
  return (
    <div className="grid gap-6">
      <Toc items={sections} border="solid" />
      <section>
        <h2 id="application" tabIndex={-1}>
          申し込み方法
        </h2>
        <p>必要な書類を窓口へお持ちください。</p>
        <h3 id="documents" tabIndex={-1}>
          必要書類
        </h3>
        <p>申込書と本人確認書類をご用意ください。</p>
      </section>
      <section>
        <h2 id="contact" tabIndex={-1}>
          問い合わせ先
        </h2>
        <p>市民センター受付でご案内します。</p>
      </section>
    </div>
  );
}
