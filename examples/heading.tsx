import { Heading } from '@dads-ui/react/heading';

export default function HeadingExample() {
  return (
    <section className="grid gap-4">
      <Heading level="h2" shoulder="令和八年度" chip>
        市民講座のご案内
      </Heading>
      <Heading level="h3" size={24} rule={2}>
        募集期間
      </Heading>
      <p>四月一日から四月三十日まで受け付けます。</p>
    </section>
  );
}
