import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Toc } from '@dads-ui/react/toc';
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

test('the link to the current fragment is marked as the current location, as in Vue', async () => {
  const initialUrl = location.href;
  try {
    const screen = await render(
      <>
        <Toc
          items={[
            { targetId: '申請方法', label: '申請方法' },
            { targetId: '問い合わせ先', label: '問い合わせ先' },
          ]}
        />
        <h2 id="申請方法" tabIndex={-1}>
          申請方法
        </h2>
        <h2 id="問い合わせ先" tabIndex={-1}>
          問い合わせ先
        </h2>
      </>,
    );
    const nav = screen.getByRole('navigation', { name: 'このページの目次' });
    const apply = nav.getByRole('link', { name: '申請方法' });
    const contact = nav.getByRole('link', { name: '問い合わせ先' });
    expect(nav.element().querySelectorAll('[aria-current]')).toHaveLength(0);
    await apply.click();
    await expect.element(apply).toHaveAttribute('aria-current', 'location');
    await contact.click();
    await expect.element(contact).toHaveAttribute('aria-current', 'location');
    await expect.element(apply).not.toHaveAttribute('aria-current');
    history.back();
    await expect.element(apply).toHaveAttribute('aria-current', 'location');
    await expect.element(contact).not.toHaveAttribute('aria-current');
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});
