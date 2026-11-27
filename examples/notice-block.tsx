import { ChipLabel } from '@dads-ui/react/chip-label';
import { NoticeBlock } from '@dads-ui/react/notice-block';

export default function NoticeBlockExample() {
  return (
    <section>
      <h2>連絡先の記入</h2>
      <label>
        電話番号 <input type="tel" autoComplete="tel" aria-describedby="phone-example" />
      </label>
      <NoticeBlock
        heading={
          <>
            <ChipLabel variant="outlined" color="light-blue">
              補足
            </ChipLabel>
            記入例
          </>
        }
        variant="fill-solid"
        color="light-blue"
      >
        <p id="phone-example">例：03-1234-5678</p>
        <details>
          <summary>内線がある場合の例</summary>
          <p>03-1234-5678（内線123）</p>
        </details>
      </NoticeBlock>
    </section>
  );
}
