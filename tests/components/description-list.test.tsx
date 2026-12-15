import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { DescriptionList, DescriptionListItem } from '@dads-ui/react/description-list';
import DescriptionListExample from '../../apps/docs/src/examples/react/description-list';

test('groups each bullet term with its own definition and indents their text equally', async () => {
  const screen = await render(<DescriptionListExample />);
  const terms = screen.getByRole('term').elements();
  expect(terms.map((term) => term.textContent)).toEqual(['受付時間', '受付場所']);
  const definitions = screen.getByRole('definition').elements();
  expect(definitions.map((definition) => definition.textContent)).toEqual([
    '平日の午前9時から午後5時まで',
    '市民センターの総合窓口',
  ]);
  const list = screen.container.querySelector('dl');
  expect(list).toHaveStyle({ rowGap: '8px' });
  for (const [i, term] of terms.entries()) {
    expect(term.parentElement?.parentElement).toBe(list);
    expect(term.nextElementSibling).toBe(definitions[i]);
    expect(term).toHaveStyle({ listStyleType: 'disc', display: 'list-item' });
    expect(definitions[i]).toHaveStyle({ marginLeft: '32px' });
  }
});

test('DescriptionList custom mode styles a leading span even without an item marker', async () => {
  const view = await render(
    <DescriptionList marker="custom">
      <DescriptionListItem marker="1." term={<span>届出</span>}>
        一階で受け付けます。
      </DescriptionListItem>
      <DescriptionListItem term={<span>相談</span>}>二階で受け付けます。</DescriptionListItem>
      <div>
        <dt>
          <span>2.</span>手続き
        </dt>
        <dd>
          <DescriptionList>
            <dt>
              <span>3.</span>関連手続き
            </dt>
            <dd>三階で受け付けます。</dd>
          </DescriptionList>
        </dd>
      </div>
    </DescriptionList>,
  );

  for (const label of ['相談', '1.', '2.', '3.']) {
    expect(view.getByText(label, { exact: true }).element()).toHaveStyle({
      display: 'inline-block',
      minWidth: '32px',
    });
  }
  expect(view.getByText('届出', { exact: true }).element()).toHaveStyle({
    display: 'inline',
    minWidth: '0px',
  });
  const term = view.getByText('相談', { exact: true }).element().parentElement;
  expect(term?.outerHTML).toBe('<dt><span>相談</span></dt>');
});

test('DescriptionList bullet mode also styles raw terms in nested lists', async () => {
  const view = await render(
    <DescriptionList marker="bullet">
      <dt>受付</dt>
      <dd>
        <DescriptionList>
          <dt>相談</dt>
          <dd>二階で受け付けます。</dd>
        </DescriptionList>
      </dd>
    </DescriptionList>,
  );

  const [outerTerm, innerTerm] = view.getByRole('term').elements();
  expect(outerTerm?.parentElement).toHaveAttribute('data-marker', 'bullet');
  expect(innerTerm?.parentElement).not.toHaveAttribute('data-marker');
  for (const term of [outerTerm, innerTerm]) {
    expect(term).toHaveStyle({
      display: 'list-item',
      fontWeight: '700',
      listStyleType: 'disc',
      marginLeft: '32px',
    });
    expect(term?.nextElementSibling).toHaveStyle({ marginLeft: '32px' });
  }
});

test('a false marker adds no empty marker element', async () => {
  const numbered = false as boolean;
  const screen = await render(
    <DescriptionList>
      <DescriptionListItem term="期限" marker={numbered && '1.'}>
        三月末
      </DescriptionListItem>
    </DescriptionList>,
  );
  expect(screen.container.querySelector('dt span')).toBeNull();
});
