import { useState } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { PageNavigation } from '@dads-ui/react/page-navigation';
import { render } from 'vitest-browser-react';
import PageNavigationExample from '../../apps/docs/src/examples/react/page-navigation';

function PageNavigationHarness() {
  const [, setSearch] = useState(window.location.search);
  return (
    <div
      onClick={(event) => {
        const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
        if (!(link instanceof HTMLAnchorElement)) return;
        const href = link.getAttribute('href');
        if (!href) return;
        event.preventDefault();
        window.history.replaceState(window.history.state, '', href);
        setSearch(window.location.search);
      }}
    >
      <PageNavigationExample />
    </div>
  );
}

test('page navigation follows real page URLs and omits unavailable controls', async () => {
  const originalUrl = window.location.href;
  window.history.replaceState(window.history.state, '', '?component=page-navigation');
  try {
    const screen = await render(<PageNavigationHarness />);
    const nav = screen.getByRole('navigation', { name: '質問のページ' });
    const previous = nav.getByRole('link', { name: '前のページ' });
    const next = nav.getByRole('link', { name: '次のページ' });
    await expect.element(previous).not.toBeInTheDocument();
    await expect.element(next).toHaveStyle({ minHeight: '56px' });
    await expect.element(nav.getByText('1 / 3', { exact: true })).toBeVisible();
    await userEvent.tab();
    await expect.element(next).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect
      .element(screen.getByRole('heading', { name: 'よくある質問：受付時間について' }))
      .toBeVisible();
    await expect.element(nav.getByText('2 / 3', { exact: true })).toBeVisible();
    await expect.element(previous).toHaveAttribute('href', '?component=page-navigation&page=1');
    await expect.element(next).toHaveAttribute('href', '?component=page-navigation&page=3');
    await next.click();
    await expect.element(nav.getByText('3 / 3', { exact: true })).toBeVisible();
    await expect.element(next).not.toBeInTheDocument();
    await previous.click();
    await expect.element(nav.getByText('2 / 3', { exact: true })).toBeVisible();
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});

test('an out-of-range page is announced as the nearest real page, as the controls treat it', async () => {
  const screen = await render(
    <>
      <PageNavigation label="結果A" page={12} pageCount={10} onPageChange={() => {}} />
      <PageNavigation label="結果B" page={0} pageCount={10} onPageChange={() => {}} />
    </>,
  );
  for (const [name, counter] of [
    ['結果A', '10 / 10'],
    ['結果B', '1 / 10'],
  ] as const) {
    const nav = screen.getByRole('navigation', { name });
    await expect.element(nav.getByText(counter, { exact: true })).toBeVisible();
  }
});
