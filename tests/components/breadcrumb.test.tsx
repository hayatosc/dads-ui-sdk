import { useState, type MouseEvent } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import BreadcrumbExample, { BreadcrumbTrail } from '../../apps/docs/src/examples/react/breadcrumb';

function BreadcrumbHarness() {
  const [revision, setRevision] = useState(0);
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    const href = link?.getAttribute('href');
    if (!href?.startsWith('?')) return;
    event.preventDefault();
    history.replaceState(history.state, '', href);
    setRevision((n) => n + 1);
  }
  return (
    <div onClick={handleClick}>
      <BreadcrumbTrail key={`trail-${revision}`} />
      <main>
        <h1>パンくずリスト</h1>
        <BreadcrumbExample key={`example-${revision}`} />
      </main>
    </div>
  );
}

test('breadcrumb names the hierarchy and links back to an ancestor', async () => {
  const originalUrl = location.href;
  history.replaceState(history.state, '', '?component=breadcrumb');
  try {
    const screen = await render(<BreadcrumbHarness />);
    const trail = screen.getByRole('navigation', { name: '現在位置' });
    const main = screen.getByRole('main');
    expect(trail.getByRole('listitem').elements()).toHaveLength(3);
    expect(main.getByRole('navigation', { name: '現在位置' }).elements()).toHaveLength(0);
    expect(
      trail.element().compareDocumentPosition(main.element()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
    await expect.element(main.getByRole('heading', { level: 1 })).toBeVisible();
    expect(trail.element().querySelector('[aria-current="page"]')?.textContent).toBe('転居の届出');
    expect(
      trail
        .getByRole('link')
        .elements()
        .map((link) => link.textContent),
    ).toEqual(['案内トップ', '手続き一覧']);
    const home = trail.getByRole('link', { name: '案内トップ' });
    const forms = trail.getByRole('link', { name: '手続き一覧' });
    await expect.element(forms).toHaveStyle({ textUnderlineOffset: '3px' });
    await userEvent.tab();
    await expect.element(home).toHaveFocus();
    await userEvent.tab();
    await expect.element(forms).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(screen.getByRole('heading', { name: '手続き一覧' })).toBeVisible();
    expect(trail.element().querySelector('[aria-current="page"]')?.textContent).toBe('手続き一覧');
    home.element().focus();
    await userEvent.keyboard('{Enter}');
    expect(location.search).toBe('?component=breadcrumb&section=home');
    expect(trail.element().querySelector('[aria-current="page"]')?.textContent).toBe('案内トップ');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
