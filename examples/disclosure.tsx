import { Disclosure } from '../registry/react/disclosure';

export default function Example() {
  return (
    <>
      <h2>講座の資料</h2>
      <p>当日配布する資料は、お持ち帰りいただけます。</p>
      <Disclosure summary="資料の形式について" backLinkLabel="「資料の形式について」の先頭へ戻る">
        <p>大きな文字で印刷した資料もご用意しています。</p>
      </Disclosure>
    </>
  );
}
