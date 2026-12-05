import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref } from 'vue';
import { StepNavigation, type NavigationStep } from '@dads-ui/vue/step-navigation';
import StepNavigationExample from '../../apps/docs/src/examples/vue/step-navigation.vue';

function stepNumber(step: Element) {
  const number = step.querySelector('span:has(+ span):nth-child(2)');
  if (!number) throw new Error('Expected a step number');
  return number;
}

test('StepNavigation exposes current, completed and error states without making unavailable steps focusable', async () => {
  const view = await render({
    render: () =>
      h('div', [
        h('button', { type: 'button' }, '最初の操作'),
        h(StepNavigation, {
          currentId: 'review',
          steps: [
            { id: 'name', title: '氏名', state: 'completed', href: '#name-fields' },
            { id: 'review', title: '確認' },
            { id: 'address', title: '住所', state: 'error', href: '#address-fields' },
            { id: 'submit', title: '提出' },
          ],
        }),
        h('button', { type: 'button' }, '次の操作'),
        h('h2', { id: 'name-fields', tabindex: -1 }, '氏名を編集'),
        h('h2', { id: 'address-fields', tabindex: -1 }, '住所を編集'),
      ]),
  });
  const nav = view.getByRole('navigation', { name: '手続きのステップ' });
  const list = nav.getByRole('list');
  const complete = nav.getByRole('link', { name: /完了.*氏名/ });
  const error = nav.getByRole('link', { name: /エラー.*住所/ });
  const current = nav.getByRole('listitem').filter({ hasText: '確認' });
  const future = nav.getByRole('listitem').filter({ hasText: '提出' });
  expect(list.element().tagName).toBe('OL');
  expect(list.getByRole('listitem').elements()).toHaveLength(4);
  await expect.element(nav.getByText('全4ステップ中、現在は2ステップ目')).toBeInTheDocument();
  expect(nav.getByRole('link').elements()).toHaveLength(2);
  await expect.element(current).toHaveAttribute('aria-current', 'step');
  await expect.element(current).toHaveAttribute('data-state', 'reached');
  await expect.element(current.getByRole('link')).not.toBeInTheDocument();
  await expect.element(future.getByRole('link')).not.toBeInTheDocument();
  await expect.element(future).not.toHaveAttribute('data-state');
  expect(stepNumber(current.element())).toHaveStyle({ outlineWidth: '2px' });
  await expect.element(error.getByText('エラー', { exact: true })).toBeVisible();
  expect(complete.element().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');

  await view.getByRole('button', { name: '最初の操作' }).click();
  await userEvent.tab();
  await expect.element(complete).toHaveFocus();
  expect(stepNumber(complete.element())).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.tab();
  await expect.element(error).toHaveFocus();
  await userEvent.tab();
  await expect.element(view.getByRole('button', { name: '次の操作' })).toHaveFocus();
  await userEvent.tab({ shift: true });
  const originalUrl = location.href;
  try {
    await userEvent.keyboard('{Enter}');
    await expect.element(view.getByRole('heading', { name: '住所を編集' })).toHaveFocus();
    expect(location.hash).toBe('#address-fields');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('StepNavigation keys rich step content by ID, forwards root attrs and handles missing progress', async () => {
  const review = { id: 'review', title: 'Review', state: 'editing', href: '   ' } as const;
  const skipped = { id: 'skipped', state: 'skipped' } as const;
  const view = await render<typeof StepNavigation>(StepNavigation, {
    props: { currentId: 'review', steps: [review, skipped], class: [{ 'text-left': true }] },
    attrs: { id: 'process', 'aria-label': 'Permit application', 'data-process': 'permit' },
    slots: {
      'title-review': () => h('strong', 'Review the permit'),
      'description-review': 'Check before submitting.',
    },
  });
  const region = view.getByRole('region', { name: 'Permit application' });
  const reviewed = region.getByRole('listitem').filter({ hasText: 'Review the permit' });
  const node = reviewed.element();
  await expect.element(region).toHaveAttribute('id', 'process');
  await expect.element(region).toHaveAttribute('data-process', 'permit');
  await expect.element(region).toHaveClass('text-left');
  await expect.element(view.getByRole('navigation')).not.toBeInTheDocument();
  await expect.element(region.getByRole('link')).not.toBeInTheDocument();
  await expect.element(reviewed).toHaveAttribute('data-state', 'editing');
  await expect.element(reviewed.getByText('編集中', { exact: true })).toBeVisible();
  await expect.element(reviewed.getByText('Check before submitting.')).toBeVisible();
  await expect.element(region.getByText('スキップされました')).toBeInTheDocument();
  expect(reviewed.getByText('Review the permit').element().tagName).toBe('STRONG');
  expect(region.getByRole('listitem').elements()[1]?.querySelector('p')).toBeNull();

  await view.rerender({ currentId: 'absent', steps: [skipped, review] });
  expect(reviewed.element()).toBe(node);
  await expect.element(reviewed).toHaveAttribute('data-last');
  await expect.element(reviewed).not.toHaveAttribute('aria-current');
  await expect.element(region.getByText('全2ステップ', { exact: true })).toBeInTheDocument();
  await view.rerender({ steps: [], summary: 'No steps available.' });
  await expect.element(region.getByText('No steps available.')).toBeInTheDocument();
  await expect.element(region.getByRole('listitem')).not.toBeInTheDocument();
});

test('StepNavigation confines horizontal overflow and draws connectors only between steps', async () => {
  await page.viewport(320, 740);
  const steps: NavigationStep[] = [
    { id: 'a' },
    { id: 'b', title: 'A title that wraps rather than overflow the whole page' },
    { id: 'c', description: 'Final step description' },
  ];
  const view = await render<typeof StepNavigation>(StepNavigation, {
    props: { currentId: 'b', steps, size: 'small' },
  });
  const root = view.getByRole('region', { name: '手続きのステップ' });
  const [first, middle, last] = root.getByRole('listitem').elements();
  if (!first || !middle || !last) throw new Error('Expected three ordered steps');
  const element = root.element();
  expect(element.scrollWidth).toBeGreaterThan(element.clientWidth);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  expect(getComputedStyle(first, '::before').display).toBe('none');
  expect(getComputedStyle(last, '::after').display).toBe('none');
  expect(getComputedStyle(middle, '::after').borderBottomWidth).toBe('1px');
  expect(stepNumber(middle)).toHaveStyle({ height: '32px' });
  await expect.element(root.getByText('Final step description')).not.toBeInViewport();
  await root.wheel({ delta: { x: element.scrollWidth } });
  await expect.element(root.getByText('Final step description')).toBeInViewport();

  await view.rerender({ orientation: 'vertical' });
  expect(root.element().scrollWidth).toBe(root.element().clientWidth);
  expect(getComputedStyle(middle, '::after').borderRightWidth).toBe('1px');
  expect(getComputedStyle(middle, '::after').borderBottomWidth).toBe('0px');
});

test('StepNavigation example keeps its destinations and current step across responsive views', async () => {
  await page.viewport(960, 740);
  const view = await render(StepNavigationExample);
  const nav = view.getByRole('navigation', { name: '来庁の準備' });
  const completed = nav.getByRole('link', { name: /完了.*書類の準備/ });
  const current = nav.getByRole('listitem').filter({ hasText: '窓口の確認' });
  await expect.element(nav).toHaveAttribute('data-orientation', 'horizontal');
  await expect
    .element(completed)
    .toHaveAttribute('href', '?component=step-navigation&step=documents');
  await expect.element(current).toHaveAttribute('aria-current', 'step');
  expect(stepNumber(current.element())).toHaveStyle({ height: '44px' });
  await expect
    .element(view.getByRole('link', { name: /次へ：訪問の前に/ }))
    .toHaveAttribute('href', '?component=step-navigation&step=visit');
  await page.viewport(375, 740);
  await expect.element(nav).toHaveAttribute('data-orientation', 'vertical');
  await expect.element(current).toHaveAttribute('aria-current', 'step');
  await expect.element(completed).toBeVisible();
});

test('Vue step navigation restores progress from the step destination', async () => {
  const originalUrl = location.href;
  history.replaceState(history.state, '', '?component=step-navigation');
  try {
    const view = await render(
      defineComponent(() => {
        const revision = ref(0);
        return () =>
          h(
            'div',
            {
              onClick: (event: MouseEvent) => {
                const link =
                  event.target instanceof Element ? event.target.closest('a[href]') : null;
                const href = link?.getAttribute('href');
                if (!href?.startsWith('?')) return;
                event.preventDefault();
                history.replaceState(history.state, '', href);
                revision.value++;
              },
            },
            [h(StepNavigationExample, { key: revision.value })],
          );
      }),
    );
    const steps = view.getByRole('navigation', { name: '来庁の準備' });
    expect(steps.element().querySelector('li[aria-current="step"]')?.textContent).toContain(
      '窓口の確認',
    );

    await steps.getByRole('link', { name: /完了.*書類の準備/ }).click();
    expect(location.search).toBe('?component=step-navigation&step=documents');
    const first = view.getByRole('region', { name: '来庁の準備' });
    await expect.element(first).toBeVisible();
    expect(first.element().querySelector('li[aria-current="step"]')?.textContent).toContain(
      '書類の準備',
    );
    expect(first.getByRole('link').elements()).toHaveLength(0);

    await view.getByRole('link', { name: '次へ：窓口の確認', exact: true }).click();
    expect(location.search).toBe('?component=step-navigation&step=office');
    await expect.element(steps).toBeVisible();
    expect(steps.element().querySelector('li[aria-current="step"]')?.textContent).toContain(
      '窓口の確認',
    );
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
