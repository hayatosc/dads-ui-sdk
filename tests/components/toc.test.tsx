import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import TocExample from '../../apps/docs/src/examples/react/toc';

test('names the navigation and links to matching headings at each level', async () => {
  const originalUrl = window.location.href;
  try {
    const screen = await render(
      <main>
        <TocExample />
      </main>,
    );
    const main = screen.getByRole('main');
    const nav = main.getByRole('navigation', { name: 'このページの目次', exact: true });
    const heading = nav.getByRole('heading', { name: 'このページの目次', level: 2 });
    const headingId = heading.element().getAttribute('id');
    if (!headingId) throw new Error('Expected the navigation heading to have an ID');
    await expect.element(nav).toHaveAttribute('aria-labelledby', headingId);
    await expect.element(heading).toHaveStyle({ fontWeight: '400' });
    await expect.element(nav).toHaveStyle({ border: '1px solid rgb(148, 148, 148)' });
    const links = nav.getByRole('link');
    expect(links.elements().map((el) => el.textContent)).toEqual([
      '申し込み方法',
      '必要書類',
      '問い合わせ先',
    ]);
    const nestedList = nav.element().querySelector('li > ul');
    if (!nestedList) throw new Error('Expected nested TOC list');
    const nested = nav.getByRole('link', { name: '必要書類' });
    expect(nestedList).toContainElement(nested.element());
    await expect.element(nested).toHaveStyle({ textDecorationLine: 'underline' });
    for (const [name, level] of [
      ['申し込み方法', 2],
      ['必要書類', 3],
      ['問い合わせ先', 2],
    ] as const) {
      const link = nav.getByRole('link', { name, exact: true });
      link.element().focus();
      await expect.element(link).toHaveStyle({ outlineWidth: '4px' });
      await userEvent.keyboard('{Enter}');
      const destination = main.getByRole('heading', { name, level, exact: true });
      await expect.element(destination).toHaveFocus();
      const id = destination.element().getAttribute('id');
      if (!id) throw new Error(`Missing destination ID for ${name}`);
      await expect.element(link).toHaveAttribute('href', `#${encodeURIComponent(id)}`);
      expect(document.querySelectorAll(`[id=${JSON.stringify(id)}]`)).toHaveLength(1);
    }
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
