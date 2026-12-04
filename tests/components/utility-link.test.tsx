import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { UtilityLink } from '@dads-ui/react/utility-link';
import UtilityLinkExample from '../../apps/docs/src/examples/react/utility-link';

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

test('utility link distinguishes a new tab and a keyboard-activatable local link', async () => {
  const originalUrl = window.location.href;
  try {
    const screen = await render(<UtilityLinkExample />);
    const external = screen.getByRole('link', {
      name: 'デジタル庁のウェブサイト 新規タブで開きます',
    });
    await expect.element(external).toHaveAttribute('target', '_blank');
    await expect.element(external).toHaveAttribute('href', 'https://www.digital.go.jp/');
    const contact = screen.getByRole('link', { name: '問い合わせ窓口' });
    const label = contact.element().querySelector(':scope > span:not([aria-hidden])');
    expect(label).toHaveStyle({ textUnderlineOffset: '3px' });
    await userEvent.tab();
    await expect.element(contact).toHaveFocus();
    await expect.element(contact).toHaveStyle({
      borderTopLeftRadius: '4px',
      backgroundColor: 'rgb(255, 212, 61)',
    });
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => window.location.href).toMatch(/#contact$/);
    await expect.element(screen.getByRole('heading', { name: '問い合わせ窓口' })).toHaveFocus();
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
