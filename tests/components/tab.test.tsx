import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import TabExample from '../../apps/docs/src/examples/react/tab';

const originalUrl = window.location.href;

afterEach(() => {
  window.history.replaceState(window.history.state, '', originalUrl);
});

function focusElement(element: Element) {
  if (!(element instanceof HTMLElement)) throw new Error('Expected HTMLElement');
  element.focus();
}

test('arrow keys choose the associated panel but cannot activate a disabled tab', async () => {
  const screen = await render(<TabExample />);
  const list = screen.getByRole('tablist', { name: '施設情報' });
  const hours = list.getByRole('tab', { name: '開館時間' });
  const access = list.getByRole('tab', { name: '交通案内' });
  const events = list.getByRole('tab', { name: '催し（準備中）' });
  await expect.element(hours).toHaveAttribute('aria-selected', 'true');
  const hoursSpan = hours.element().querySelector('span');
  if (!hoursSpan) throw new Error('Expected tab label span');
  expect(getComputedStyle(hoursSpan).borderTopWidth).toBe('5px');
  expect(getComputedStyle(hoursSpan).fontWeight).toBe('700');
  focusElement(screen.getByRole('tabpanel', { name: '開館時間' }).element());
  await userEvent.tab({ shift: true });
  await expect.element(hours).toHaveFocus();
  await userEvent.keyboard('{ArrowLeft}');
  await expect.element(hours).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(hours).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(access).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(hours).toHaveFocus();
  await expect.element(hours).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(access).toHaveFocus();
  await expect
    .element(screen.getByRole('tabpanel', { name: '交通案内' }))
    .toHaveTextContent('中央駅の東口から徒歩五分です。');
  await expect
    .element(screen.getByText('火曜日から日曜日の午前九時に開館します。'))
    .not.toBeVisible();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(events).toHaveFocus();
  await expect.element(events).toHaveAttribute('aria-disabled', 'true');
  await userEvent.keyboard('{Enter}');
  await expect.element(access).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{Home}');
  await expect.element(hours).toHaveFocus();
  await expect.element(hours).toHaveAttribute('aria-selected', 'true');
});

test('vertical manual tabs separate moving focus from activation', async () => {
  const screen = await render(<TabExample />);
  const list = screen.getByRole('tablist', { name: '館内案内' });
  const first = list.getByRole('tab', { name: '一階' });
  const second = list.getByRole('tab', { name: '二階' });
  await expect.element(list).toHaveAttribute('aria-orientation', 'vertical');
  await expect.element(list).toHaveStyle({ flexDirection: 'column' });
  focusElement(first.element());
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(second).toHaveFocus();
  await expect.element(first).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{ArrowLeft}');
  await expect.element(first).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(second).toHaveFocus();
  await expect.element(first).toHaveAttribute('aria-selected', 'true');
  await expect.element(screen.getByRole('tabpanel', { name: '一階' })).toBeVisible();
  await userEvent.keyboard('{Home}');
  await expect.element(first).toHaveFocus();
  await userEvent.keyboard('{End}');
  await expect.element(second).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(second).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(second).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect
    .element(screen.getByRole('tabpanel', { name: '二階' }))
    .toHaveTextContent('静かな学習室があります。');
  await expect.element(second).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{Home}');
  await expect.element(second).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{Enter}');
  await expect.element(first).toHaveAttribute('aria-selected', 'true');
});

test('service links are separate Tab stops and activation focuses the revealed heading', async () => {
  const beforeUrl = window.location.href;
  const screen = await render(<TabExample />);
  const list = screen.getByRole('list', { name: '手続きの流れ' });
  const before = list.getByRole('link', { name: '申請前' });
  const after = list.getByRole('link', { name: '申請後' });
  expect(list.getByRole('listitem').elements()).toHaveLength(2);
  await expect.element(before).toHaveAttribute('aria-current', 'true');
  await expect.element(after).not.toHaveAttribute('aria-current');
  await expect.element(screen.getByText('受付番号を保管してください。')).not.toBeVisible();
  await userEvent.tab();
  await expect.element(before).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(before).toHaveFocus();
  await userEvent.tab();
  await expect.element(after).toHaveFocus();
  await expect.element(before).toHaveAttribute('aria-current', 'true');
  await userEvent.keyboard('{Enter}');
  const heading = screen.getByRole('heading', { name: '申請後', level: 3 });
  await expect.element(heading).toHaveFocus();
  await expect.element(heading).toHaveAttribute('tabindex', '-1');
  const target = heading.element().parentElement?.getAttribute('id');
  expect(target).toBeTruthy();
  await expect.element(after).toHaveAttribute('href', `#${target}`);
  await expect.element(before).not.toHaveAttribute('aria-current');
  await expect.element(after).toHaveAttribute('aria-current', 'true');
  await expect.element(screen.getByText('受付番号を保管してください。')).toBeVisible();
  await expect.element(screen.getByText('申請内容を確認します。')).not.toBeVisible();
  await after.click();
  await expect.element(heading).toHaveFocus();
  await before.click();
  await expect.element(screen.getByRole('heading', { name: '申請前', level: 3 })).toHaveFocus();
  expect(window.location.href).toBe(beforeUrl);
});

test('page links navigate to different documents and expose only the current page', async () => {
  const screen = await render(<TabExample />);
  const list = screen.getByRole('list', { name: '案内ページ' });
  const overview = list.getByRole('link', { name: '申請の概要' });
  const documents = list.getByRole('link', { name: '必要書類' });
  await expect.element(overview).toHaveAttribute('href', '?component=tab&section=overview');
  await expect.element(overview).toHaveAttribute('aria-current', 'page');
  await expect.element(documents).toHaveAttribute('href', '?component=tab&section=documents');
  await expect.element(documents).not.toHaveAttribute('aria-current');
  expect(screen.container.querySelectorAll('[data-mode="links"] [role="tabpanel"]')).toHaveLength(
    0,
  );
  expect(screen.getByRole('tablist').elements()).toHaveLength(2);
  expect(screen.getByRole('tabpanel').elements()).toHaveLength(2);

  let navigatedHref: string | null = null;
  const interceptNavigation = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (anchor instanceof HTMLAnchorElement) {
      event.preventDefault();
      navigatedHref = anchor.getAttribute('href');
      window.history.pushState(null, '', anchor.href);
    }
  };
  window.addEventListener('click', interceptNavigation);
  try {
    focusElement(overview.element());
    await userEvent.tab();
    await expect.element(documents).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(navigatedHref).toBe('?component=tab&section=documents');
    expect(window.location.search).toBe('?component=tab&section=documents');
  } finally {
    window.removeEventListener('click', interceptNavigation);
  }

  await screen.unmount();
  const docsScreen = await render(<TabExample />);
  const docsList = docsScreen.getByRole('list', { name: '案内ページ' });
  const docsOverview = docsList.getByRole('link', { name: '申請の概要' });
  const docsLink = docsList.getByRole('link', { name: '必要書類' });
  await expect.element(docsLink).toHaveAttribute('aria-current', 'page');
  await expect.element(docsOverview).not.toHaveAttribute('aria-current');
  await expect.element(docsScreen.getByText('本人確認書類を用意してください。')).toBeVisible();

  const popped = new Promise<void>((resolve) =>
    window.addEventListener('popstate', () => resolve(), { once: true }),
  );
  window.history.back();
  await popped;
  await docsScreen.unmount();

  const backScreen = await render(<TabExample />);
  await expect
    .element(
      backScreen
        .getByRole('list', { name: '案内ページ' })
        .getByRole('link', { name: '申請の概要' }),
    )
    .toHaveAttribute('aria-current', 'page');
});
