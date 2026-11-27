import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import DescriptionListExample from '../../examples/description-list';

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
