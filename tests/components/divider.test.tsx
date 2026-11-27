import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Divider } from '@dads-ui/react/divider';

test('only the thematic break has separator semantics and neither divider takes focus', async () => {
  const screen = await render(
    <>
      <button>前へ</button>
      <Divider />
      <Divider decorative width={2} lineStyle="dashed" />
      <a href="#after">次へ</a>
    </>,
  );
  const thematic = screen.getByRole('separator');
  expect(thematic.elements()).toHaveLength(1);
  await expect.element(thematic).toHaveStyle({ borderTop: '1px solid rgb(148, 148, 148)' });
  const decorative = thematic.element().nextElementSibling;
  expect(decorative).not.toHaveRole('separator');
  expect(decorative).toHaveStyle({ borderTop: '2px dashed rgb(148, 148, 148)' });
  await screen.getByRole('button', { name: '前へ' }).click();
  await userEvent.tab();
  await expect.element(screen.getByRole('link', { name: '次へ' })).toHaveFocus();
});
