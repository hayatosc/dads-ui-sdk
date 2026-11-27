import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { UtilityLink } from '@dads-ui/react/utility-link';

test('keyboard focus has a visible outline on either side of a decorative separator', async () => {
  const screen = await render(
    <nav aria-label="関連情報">
      <UtilityLink href="/location">現在位置</UtilityLink>
      <span aria-hidden="true">|</span>
      <UtilityLink href="/guide">ページ案内</UtilityLink>
    </nav>,
  );
  const nav = screen.getByRole('navigation', { name: '関連情報' });
  await expect.element(nav.getByText('|')).toBeVisible();
  for (const name of ['現在位置', 'ページ案内']) {
    await userEvent.tab();
    const link = nav.getByRole('link', { name });
    await expect.element(link).toHaveFocus();
    await expect.element(link).toHaveStyle({ outlineStyle: 'solid', outlineWidth: '4px' });
  }
});
