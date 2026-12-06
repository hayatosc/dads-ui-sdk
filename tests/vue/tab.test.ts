import { expect, expectTypeOf, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import { Tab as DadsTab } from '@dads-ui/vue/tab';
import TabExample from '../../apps/docs/src/examples/vue/tab.vue';

const items = [
  { value: 'overview', label: 'Overview' },
  { value: 'details', label: 'Details' },
  { value: 'reports', label: 'Reports', disabled: true },
] as const;
const panel = ({ value }: { value: string }) => h('p', `Panel for ${value}`);

test('Tab example mounts without missing required prop warnings in development', async () => {
  const warnings: string[] = [];
  await render(TabExample, {
    global: { config: { warnHandler: (message) => warnings.push(message) } },
  });
  expect(warnings).not.toContainEqual(expect.stringContaining('Missing required prop:'));
});

test('Tab service mode leaves links in the native Tab order and focuses the revealed heading', async () => {
  const view = await render(TabExample);
  const list = view.getByRole('list', { name: '手続きの流れ' });
  const before = list.getByRole('link', { name: '申請前' });
  const after = list.getByRole('link', { name: '申請後' });
  const heading = view.getByRole('heading', { name: '申請後', level: 3 });
  const url = location.href;

  await userEvent.tab();
  await expect.element(before).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(before).toHaveFocus();
  await userEvent.tab();
  await expect.element(after).toHaveFocus();
  await expect.element(before).toHaveAttribute('aria-current', 'true');
  await expect.element(after).not.toHaveAttribute('aria-current');
  await expect.element(view.getByText('受付番号を保管してください。')).not.toBeVisible();

  await userEvent.keyboard('{Enter}');
  await expect.element(heading).toHaveFocus();
  await expect.element(heading).toHaveAttribute('tabindex', '-1');
  await expect.element(after).toHaveAttribute('href', `#${heading.element().parentElement?.id}`);
  await expect.element(after).toHaveAttribute('aria-current', 'true');
  await expect.element(before).not.toHaveAttribute('aria-current');
  await expect.element(view.getByText('受付番号を保管してください。')).toBeVisible();
  await expect.element(view.getByText('申請内容を確認します。')).not.toBeVisible();
  await after.click();
  await expect.element(heading).toHaveFocus();
  expect(location.href).toBe(url);
});

test('Tab service mode orders bottom links after their panels and falls back if the active item is removed', async () => {
  const view = await render<typeof DadsTab>(DadsTab, {
    props: {
      label: 'Service',
      items: items.slice(0, 2),
      position: 'bottom',
      headingLevel: 5,
      class: ['w-full', { 'text-left': true }],
    },
    attrs: { id: 'service-tabs' },
    slots: { panel },
  });
  const list = view.getByRole('list', { name: 'Service' });
  const overview = list.getByRole('link', { name: 'Overview' });
  const details = list.getByRole('link', { name: 'Details' });
  const root = list.element().parentElement;

  expect(root?.id).toBe('service-tabs');
  expect(root).toHaveClass('w-full', 'text-left');
  await expect
    .element(view.getByRole('heading', { name: 'Service', level: 5 }))
    .not.toHaveAttribute('id', 'service-tabs');
  expect(root?.lastElementChild).toBe(list.element());
  await details.click();
  await expect.element(view.getByRole('heading', { name: 'Details', level: 6 })).toHaveFocus();
  await view.rerender({ items: items.slice(0, 1) });
  await expect.element(overview).toHaveAttribute('aria-current', 'true');
  await expect.element(view.getByText('Panel for overview')).toBeVisible();
});

test('Tab application mode lets the SDK rove and select automatically while disabled tabs only receive focus', async () => {
  const view = await render<typeof DadsTab>(DadsTab, {
    props: {
      mode: 'application',
      label: 'Application',
      items: [{ value: 'archive', label: 'Archive', disabled: true }, ...items],
      position: 'bottom',
    },
    slots: { panel },
  });
  const list = view.getByRole('tablist', { name: 'Application' });
  const overview = list.getByRole('tab', { name: 'Overview' });
  const details = list.getByRole('tab', { name: 'Details' });
  const reports = list.getByRole('tab', { name: 'Reports' });
  const overviewPanel = view.getByRole('tabpanel', { name: 'Overview' });

  await expect.element(overviewPanel).toBeVisible();
  await userEvent.tab();
  await expect.element(overviewPanel).toHaveFocus();
  await userEvent.tab();
  await expect.element(overview).toHaveFocus();
  expect(
    list
      .getByRole('tab')
      .elements()
      .map((tab) => tab.getAttribute('tabindex')),
  ).toEqual(['-1', '0', '-1', '-1']);
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(details).toHaveFocus();
  const detailsPanel = view.getByRole('tabpanel', { name: 'Details' });
  await expect.element(detailsPanel).toHaveTextContent('Panel for details');
  await expect.element(detailsPanel).toHaveAttribute('aria-labelledby', details.element().id);
  await expect.element(details).toHaveAttribute('aria-controls', detailsPanel.element().id);
  await expect.poll(() => view.getByRole('tabpanel').elements()).toHaveLength(1);
  await expect.element(view.getByText('Panel for overview')).not.toBeVisible();

  await userEvent.keyboard('{ArrowDown}');
  await expect.element(reports).toHaveFocus();
  await expect.element(reports).toHaveAttribute('aria-disabled', 'true');
  await userEvent.keyboard('{Enter} ');
  await expect.element(details).toHaveAttribute('aria-selected', 'true');
  expect(view.emitted('update:modelValue')).toEqual([['details']]);
  await userEvent.keyboard('{Home}');
  const archive = list.getByRole('tab', { name: 'Archive' });
  await expect.element(archive).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(archive).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(overview).toHaveFocus();
  await expect.element(overview).toHaveAttribute('aria-selected', 'true');
});

test('Tab example binds application selection with v-model without changing another tablist', async () => {
  const view = await render(TabExample);
  const facilities = view.getByRole('tablist', { name: '施設情報' });
  const access = facilities.getByRole('tab', { name: '交通案内' });
  await access.click();
  await expect.element(access).toHaveAttribute('aria-selected', 'true');
  await expect.element(view.getByRole('tabpanel', { name: '交通案内' })).toBeVisible();
  await expect
    .element(view.getByRole('tablist', { name: '館内案内' }).getByRole('tab', { name: '一階' }))
    .toHaveAttribute('aria-selected', 'true');
});

test('Tab application mode keeps controlled manual selection separate from focus and emits selected values', async () => {
  const view = await render<typeof DadsTab>(DadsTab, {
    props: {
      mode: 'application',
      label: 'Application',
      items,
      position: 'left',
      activation: 'manual',
      modelValue: 'overview',
    },
    slots: { panel, label: ({ label }: { label: string }) => h('strong', label) },
  });
  const list = view.getByRole('tablist', { name: 'Application' });
  const overview = list.getByRole('tab', { name: 'Overview' });
  const details = list.getByRole('tab', { name: 'Details' });

  await expect.element(list).toHaveAttribute('aria-orientation', 'vertical');
  expect(details.element().querySelector('strong')?.textContent).toBe('Details');
  await userEvent.tab();
  await expect.element(overview).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(details).toHaveFocus();
  await userEvent.keyboard('{ArrowLeft}');
  await expect.element(overview).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(details).toHaveFocus();
  await expect.element(overview).toHaveAttribute('aria-selected', 'true');
  expect(view.emitted('update:modelValue')).toBeUndefined();
  await userEvent.keyboard(' ');
  expect(view.emitted('update:modelValue')).toEqual([['details']]);
  await expect.element(overview).toHaveAttribute('aria-selected', 'true');
  await view.rerender({ modelValue: 'details' });
  await expect.element(details).toHaveAttribute('aria-selected', 'true');
  await expect.element(view.getByRole('tabpanel', { name: 'Details' })).toBeVisible();
  await view.rerender({ modelValue: null });
  await expect.element(details).toHaveAttribute('aria-selected', 'false');
  await expect.element(view.getByRole('tabpanel')).not.toBeInTheDocument();
});

test('Tab application alternate arrows wrap in RTL and ignore modified or composing events', async () => {
  const keydowns: KeyboardEvent[] = [];
  const view = await render<typeof DadsTab>(DadsTab, {
    props: {
      mode: 'application',
      label: 'RTL application',
      items,
      position: 'right',
      loop: true,
    },
    attrs: { dir: 'rtl', onKeydown: (event: KeyboardEvent) => keydowns.push(event) },
  });
  const overview = view.getByRole('tab', { name: 'Overview' });
  const details = view.getByRole('tab', { name: 'Details' });
  const reports = view.getByRole('tab', { name: 'Reports' });
  await userEvent.tab();
  await expect.element(overview).toHaveFocus();

  const events = [
    { altKey: true },
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { isComposing: true },
    { keyCode: 229 },
  ];
  for (const options of events) {
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
      ...options,
    });
    overview.element().dispatchEvent(event);
    expect(keydowns.at(-1)).toBe(event);
    expect(event.defaultPrevented).toBe(false);
    await expect.element(overview).toHaveFocus();
  }
  expect(keydowns.filter(({ key }) => key === 'ArrowRight')).toHaveLength(events.length);
  const handledArrow = new KeyboardEvent('keydown', {
    key: 'ArrowRight',
    bubbles: true,
    cancelable: true,
  });
  handledArrow.preventDefault();
  overview.element().dispatchEvent(handledArrow);
  await expect.element(overview).toHaveFocus();
  await expect.element(overview).toHaveAttribute('aria-selected', 'true');
  const alternateArrow = new KeyboardEvent('keydown', {
    key: 'ArrowLeft',
    bubbles: true,
    cancelable: true,
  });
  overview.element().dispatchEvent(alternateArrow);
  expect(alternateArrow.defaultPrevented).toBe(true);
  expect(keydowns.filter(({ key }) => key === 'ArrowLeft')).toEqual([alternateArrow]);
  await expect.element(details).toHaveFocus();
  await expect.element(details).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');
  await expect.element(reports).toHaveFocus();
  await expect.element(overview).toHaveAttribute('aria-selected', 'true');
  expect(view.emitted('update:modelValue')).toEqual([['details'], ['overview']]);
});

test('Tab links mode requires currentValue and hrefs in its public props', () => {
  type LinkProps = Extract<InstanceType<typeof DadsTab>['$props'], { mode: 'links' }>;
  expectTypeOf<LinkProps['currentValue']>().toEqualTypeOf<string>();
  expectTypeOf<LinkProps['items'][number]['href']>().toEqualTypeOf<string>();
});

test('Tab links mode renders native destinations and page-current state without local panels', async () => {
  const pages = items
    .slice(0, 2)
    .map(({ value, label }) => ({ value, label, href: `?page=${value}` }));
  const view = await render<typeof DadsTab>(DadsTab, {
    props: { mode: 'links', items: pages, label: 'Pages', currentValue: 'overview' },
    slots: { panel },
  });
  const list = view.getByRole('list', { name: 'Pages' });
  const overview = list.getByRole('link', { name: 'Overview' });
  const details = list.getByRole('link', { name: 'Details' });
  await expect.element(overview).toHaveAttribute('href', '?page=overview');
  await expect.element(details).toHaveAttribute('href', '?page=details');
  await expect.element(overview).toHaveAttribute('aria-current', 'page');
  await expect.element(details).not.toHaveAttribute('aria-current');
  await view.rerender({ currentValue: 'details' });
  await expect.element(overview).not.toHaveAttribute('aria-current');
  await expect.element(details).toHaveAttribute('aria-current', 'page');
  await expect.element(view.getByRole('tablist')).not.toBeInTheDocument();
  await expect.element(view.getByText('Panel for details')).not.toBeInTheDocument();
});

test('Vue tab example follows page links with Enter and restores the current page on Back', async () => {
  const originalUrl = window.location.href;
  const view = await render(TabExample);
  const list = view.getByRole('list', { name: '案内ページ' });
  const overview = list.getByRole('link', { name: '申請の概要' });
  const documents = list.getByRole('link', { name: '必要書類' });
  await expect.element(overview).toHaveAttribute('aria-current', 'page');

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
    const overviewEl = overview.element();
    if (!(overviewEl instanceof HTMLElement)) throw new Error('Expected HTMLElement');
    overviewEl.focus();
    await userEvent.tab();
    await expect.element(documents).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(navigatedHref).toBe('?component=tab&section=documents');
    expect(window.location.search).toBe('?component=tab&section=documents');
    await view.unmount();

    const docsView = await render(TabExample);
    const docsList = docsView.getByRole('list', { name: '案内ページ' });
    await expect
      .element(docsList.getByRole('link', { name: '必要書類' }))
      .toHaveAttribute('aria-current', 'page');
    await expect
      .element(docsList.getByRole('link', { name: '申請の概要' }))
      .not.toHaveAttribute('aria-current');
    await expect.element(docsView.getByText('本人確認書類を用意してください。')).toBeVisible();
    expect(
      docsView.container.querySelectorAll('[data-mode="links"] [role="tabpanel"]'),
    ).toHaveLength(0);

    const popped = new Promise<void>((resolve) =>
      window.addEventListener('popstate', () => resolve(), { once: true }),
    );
    window.history.back();
    await popped;
    await docsView.unmount();

    const backView = await render(TabExample);
    await expect
      .element(
        backView
          .getByRole('list', { name: '案内ページ' })
          .getByRole('link', { name: '申請の概要' }),
      )
      .toHaveAttribute('aria-current', 'page');
  } finally {
    window.removeEventListener('click', interceptNavigation);
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
