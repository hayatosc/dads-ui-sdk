import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref } from 'vue';
import Disclosure from '@dads-ui/vue/disclosure';
import DisclosureExample from '../../app/vue/examples/disclosure.vue';

test('Disclosure uses native keyboard toggling, skips closed content and returns focus to its summary', async () => {
  const view = await render(
    defineComponent(
      () => () => h('div', [h('button', '前へ'), h(DisclosureExample), h('button', '次へ')]),
    ),
  );
  const details = view.container.querySelector('details');
  const summary = details?.querySelector('summary');
  const icon = summary?.querySelector('svg');
  if (!details || !summary || !icon) throw new Error('Expected native disclosure markup');
  const content = view.getByText('大きな文字で印刷した資料もご用意しています。');
  const after = view.getByRole('button', { name: '次へ' });
  expect(details.firstElementChild).toBe(summary);
  expect(summary).toHaveAccessibleName('資料の形式について');
  expect(icon).toHaveAttribute('aria-hidden', 'true');
  expect(details.contains(content.element())).toBe(true);
  await expect.element(content).not.toBeVisible();

  const initialUrl = location.href;
  try {
    await view.getByRole('button', { name: '前へ' }).click();
    await userEvent.tab();
    await expect.element(summary).toHaveFocus();
    await expect.element(summary).toHaveStyle({ outlineWidth: '4px', columnGap: '8px' });
    await userEvent.tab();
    await expect.element(after).toHaveFocus();

    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Space}');
    await expect.element(content).toBeVisible();
    await expect.element(icon).toHaveStyle({ rotate: '180deg' });
    await userEvent.tab();
    const back = view.getByRole('link', { name: '「資料の形式について」の先頭へ戻る' });
    await expect.element(back).toHaveAttribute('href', `#${summary.id}`);
    await expect.element(back).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(summary).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(content).not.toBeVisible();
    await userEvent.tab();
    await expect.element(after).toHaveFocus();
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('Disclosure takes defaultOpen once and preserves native details attributes and events', async () => {
  const toggleTargets: (EventTarget | null)[] = [];
  const view = await render(Disclosure, {
    props: { defaultOpen: true, class: ['mb-4', { 'mt-4': true }] },
    attrs: {
      id: 'course-details',
      name: 'course',
      'data-course': 'spring',
      onToggle: (event: ToggleEvent) => toggleTargets.push(event.currentTarget),
    },
    slots: {
      summary: () => h('span', '申込方法'),
      default: () => h('input', { 'aria-label': '申込番号' }),
    },
  });
  const details = view.container.querySelector('details');
  const summary = details?.querySelector('summary');
  if (!details || !summary) throw new Error('Expected native disclosure markup');
  const input = view.getByLabelText('申込番号');
  expect(details).toHaveAttribute('id', 'course-details');
  expect(details).toHaveAttribute('name', 'course');
  expect(details).toHaveAttribute('data-course', 'spring');
  expect(details).toHaveClass('dads-disclosure', 'mb-4', 'mt-4');
  expect(summary).toHaveAccessibleName('申込方法');
  await expect.element(input).toBeVisible();
  expect(details.querySelector('a')).toBeNull();
  await expect.poll(() => toggleTargets).toEqual([details]);

  await view.rerender({ defaultOpen: false });
  await input.fill('0123');
  await userEvent.click(summary);
  await expect.element(input).not.toBeVisible();
  await expect.poll(() => toggleTargets).toEqual([details, details]);
  await userEvent.click(summary);
  await expect.element(input).toHaveValue('0123');
});

test('Disclosure synchronizes native toggles and parent changes through v-model:open', async () => {
  const parentOpen = ref(false);
  const updates: boolean[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(
          Disclosure,
          {
            defaultOpen: true,
            open: parentOpen.value,
            onToggle: (event: ToggleEvent) => {
              expect(parentOpen.value).toBe(event.newState === 'open');
              event.stopImmediatePropagation();
            },
            'onUpdate:open': (value: boolean) => {
              updates.push(value);
              parentOpen.value = value;
            },
          },
          { summary: () => '受講条件', default: () => h('p', 'どなたでも受講できます。') },
        ),
    ),
  );
  const summary = view.getByText('受講条件');
  const content = view.getByText('どなたでも受講できます。');
  await expect.element(content).not.toBeVisible();

  parentOpen.value = true;
  await expect.element(content).toBeVisible();
  await summary.click();
  await expect.poll(() => parentOpen.value).toBe(false);
  await expect.element(content).not.toBeVisible();
  await summary.click();
  await expect.poll(() => parentOpen.value).toBe(true);
  await expect.element(content).toBeVisible();
  expect(updates).toEqual([false, true]);

  parentOpen.value = false;
  await expect.element(content).not.toBeVisible();
});

test('Disclosure restores the controlled open state when its parent declines a native toggle', async () => {
  const updates: boolean[] = [];
  const nativeStates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h('div', [
          h('button', '前へ'),
          h(
            Disclosure,
            {
              open: false,
              'onUpdate:open': (value: boolean) => updates.push(value),
              onToggle: (event: ToggleEvent) => nativeStates.push(event.newState),
            },
            { summary: () => '申込方法', default: () => h('input', { 'aria-label': '申込番号' }) },
          ),
          h('button', '次へ'),
        ]),
    ),
  );
  const summary = view.getByText('申込方法');
  const input = view.getByLabelText('申込番号');
  await view.getByRole('button', { name: '前へ' }).click();
  await userEvent.tab();
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard('{Space}');

  await expect.poll(() => nativeStates).toEqual(['open', 'closed']);
  await expect.element(input).not.toBeVisible();
  await userEvent.tab();
  await expect.element(view.getByRole('button', { name: '次へ' })).toHaveFocus();
  expect(updates).toEqual([true]);
});

test('Disclosure does not reopen against another controlled disclosure in its native name group', async () => {
  const updates: [string, boolean][] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          ['申込方法', '受講条件'].map((label) =>
            h(
              Disclosure,
              {
                name: 'course',
                open: true,
                'onUpdate:open': (value: boolean) => updates.push([label, value]),
              },
              { summary: () => label },
            ),
          ),
        ),
    ),
  );

  await expect.poll(() => updates.length).toBeGreaterThan(0);
  // Let a potential reopen/close feedback loop deliver its follow-up toggle events.
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
  expect(updates).toEqual([['受講条件', false]]);
  expect(Array.from(view.container.querySelectorAll('details'), (details) => details.open)).toEqual(
    [true, false],
  );
});

test('Disclosure restores a rejected close when an open disclosure with the same name is in another tree', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const container = host.attachShadow({ mode: 'open' }).appendChild(document.createElement('div'));
  const outside = document.body.appendChild(document.createElement('details'));
  outside.name = 'course';
  outside.open = true;
  const updates: boolean[] = [];
  const nativeStates: string[] = [];

  try {
    const view = await render(Disclosure, {
      container,
      props: { open: true, 'onUpdate:open': (value: boolean) => updates.push(value) },
      attrs: {
        name: 'course',
        onToggle: (event: ToggleEvent) => nativeStates.push(event.newState),
      },
      slots: { summary: () => '受講条件' },
    });
    await expect.poll(() => nativeStates).toEqual(['open']);
    await view.getByText('受講条件').click();
    await expect.poll(() => nativeStates).toEqual(['open', 'closed', 'open']);
    expect(updates).toEqual([false]);
    expect(container.querySelector('details')?.open).toBe(true);
    expect(outside.open).toBe(true);
  } finally {
    host.remove();
    outside.remove();
  }
});
