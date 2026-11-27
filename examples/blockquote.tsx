import { Blockquote } from '@dads-ui/react/blockquote';

const source = 'https://laws.e-gov.go.jp/law/321CONSTITUTION';

export default function BlockquoteExample() {
  return (
    <figure>
      <Blockquote cite={source}>
        <p>すべて国民は、個人として尊重される。</p>
      </Blockquote>
      <figcaption className="mt-4">
        出典：
        <cite>
          <a className="underline" href={source}>
            日本国憲法 第十三条
          </a>
        </cite>
        （抜粋）
      </figcaption>
    </figure>
  );
}
