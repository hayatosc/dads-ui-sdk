import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, shallowRef } from 'vue';
import { Accordion } from '@dads-ui/vue/accordion';
import AccordionExample from '../../apps/docs/src/examples/vue/accordion.vue';

test('Accordion opens independently with Enter and Space and skips closed content in Tab order', async () => {
  const view = await render(AccordionExample);
  const [first, second] = view.container.querySelectorAll('details > summary');
  if (!first || !second) throw new Error('Expected two native summaries');
  const firstContent = view.getByText(
    '住所のわかる本人確認書類を持って、貸出カウンターへお越しください。',
  );
  const secondContent = view.getByText(
    '開館中はカウンターへ、閉館後は入口の返却ポストへお返しください。',
  );
  const back = view.getByRole('link', { name: '「図書館カードを作るには」の先頭へ戻る' });

  expect(first.parentElement?.firstElementChild).toBe(first);
  expect(first.querySelector('h2')).toHaveTextContent('図書館カードを作るには');
  expect(first).toHaveAccessibleName('図書館カードを作るには');
  expect(second).toHaveAccessibleName('本を返すには');
  await expect.element(firstContent).not.toBeVisible();
  await expect.element(secondContent).not.toBeVisible();

  await userEvent.tab();
  expect(first).toHaveFocus();
  expect(first).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.keyboard('{Enter}');
  await expect.element(firstContent).toBeVisible();
  await userEvent.tab();
  await expect.element(back).toHaveFocus();
  await userEvent.tab();
  expect(second).toHaveFocus();
  await userEvent.keyboard('{Space}');
  await expect.element(secondContent).toBeVisible();
  await expect.element(firstContent).toBeVisible();
  expect(view.container.querySelectorAll('details[open]')).toHaveLength(2);

  const initialUrl = location.href;
  try {
    await expect.element(back).toHaveAttribute('href', `#${first.id}`);
    await userEvent.tab({ shift: true });
    await expect.element(back).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(first).toHaveFocus();
    await userEvent.keyboard('{Space}');
    await expect.element(firstContent).not.toBeVisible();
    await userEvent.tab();
    expect(second).toHaveFocus();
    await expect.element(secondContent).toBeVisible();
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('Accordion syncs the native open state with v-model without affecting a nested summary', async () => {
  const open = shallowRef(true);
  const toggled: { target: HTMLDetailsElement; modelOpen: boolean; nativeOpen: boolean }[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(
          Accordion,
          {
            open: open.value,
            'onUpdate:open': (next: boolean) => (open.value = next),
            onToggle: (event: ToggleEvent) => {
              const target = event.currentTarget;
              if (target instanceof HTMLDetailsElement) {
                toggled.push({ target, modelOpen: open.value, nativeOpen: target.open });
              }
              event.stopImmediatePropagation();
            },
            id: 'parent-accordion',
            class: ['border-0', { 'text-left': true }],
            backLinkLabel: '親の先頭へ戻る',
          },
          {
            summary: () => '親',
            default: () =>
              h(
                Accordion,
                { id: 'child-accordion', headingAs: 'h3', backLinkLabel: '子の先頭へ戻る' },
                { summary: () => h('strong', '子'), default: () => h('p', '詳細') },
              ),
          },
        ),
    ),
  );
  const [parent, child] = view.container.querySelectorAll('details');
  const parentSummary = parent?.querySelector('summary');
  const childSummary = child?.querySelector('summary');
  if (!parent || !child || !parentSummary || !childSummary)
    throw new Error('Expected nested native accordions');
  expect(parent).toHaveAttribute('id', 'parent-accordion');
  expect(parent).toHaveClass('text-left');
  expect(parent).toHaveStyle({ borderBottomWidth: '0px' });
  expect(childSummary.querySelector('h3 > strong')).toHaveTextContent('子');
  expect(childSummary.id).not.toBe(parentSummary.id);
  expect(parent.open).toBe(true);
  expect(child.open).toBe(false);
  const angles = () =>
    Array.from(view.container.querySelectorAll('summary > * > span[aria-hidden="true"]'), (icon) =>
      getComputedStyle(icon).getPropertyValue('rotate'),
    );
  expect(angles()).toEqual(['180deg', 'none']);

  await view.getByText('子', { exact: true }).click();
  expect(angles()).toEqual(['180deg', '180deg']);
  await expect
    .element(view.getByRole('link', { name: '子の先頭へ戻る' }))
    .toHaveAttribute('href', `#${childSummary.id}`);
  await expect
    .element(view.getByRole('link', { name: '親の先頭へ戻る' }))
    .toHaveAttribute('href', `#${parentSummary.id}`);
  await view.getByText('親', { exact: true }).click();
  await expect
    .poll(() => toggled.at(-1))
    .toEqual({
      target: parent,
      modelOpen: false,
      nativeOpen: false,
    });
  expect(child.open).toBe(true);

  open.value = true;
  await expect.element(view.getByText('詳細', { exact: true })).toBeVisible();
  expect(angles()).toEqual(['180deg', '180deg']);
});

test.each([false, true])(
  'Accordion restores open=%s when the parent declines a toggle',
  async (open) => {
    const updates: boolean[] = [];
    const toggles: boolean[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h(
            Accordion,
            {
              open,
              'onUpdate:open': (next: boolean) => updates.push(next),
              onToggle: (event: ToggleEvent) => {
                const target = event.currentTarget;
                if (target instanceof HTMLDetailsElement) toggles.push(target.open);
              },
            },
            { summary: () => 'Controlled' },
          ),
      ),
    );
    const details = view.container.querySelector('details');
    if (!details) throw new Error('Expected a native details element');
    expect(details.open).toBe(open);

    await view.getByText('Controlled', { exact: true }).click();
    await expect.poll(() => toggles.slice(-2)).toEqual([!open, open]);
    expect(details.open).toBe(open);
    expect(updates).toEqual([!open]);
  },
);

test('Accordion honors a one-way open prop without an update listener', async () => {
  const open = shallowRef(false);
  const toggles: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(
          Accordion,
          { open: open.value, onToggle: (event: ToggleEvent) => toggles.push(event.newState) },
          { summary: () => 'Controlled' },
        ),
    ),
  );
  const summary = view.getByText('Controlled', { exact: true });
  const details = view.container.querySelector('details');
  if (!details) throw new Error('Expected a native details element');
  expect(details.open).toBe(false);

  await summary.click();
  await expect.poll(() => toggles).toEqual(['open', 'closed']);
  expect(details.open).toBe(false);

  open.value = true;
  await expect.poll(() => toggles).toEqual(['open', 'closed', 'open']);
  expect(details.open).toBe(true);
  await summary.click();
  await expect.poll(() => toggles.slice(-2)).toEqual(['closed', 'open']);
  expect(details.open).toBe(true);
});

test('Accordion stays uncontrolled when given only an update listener', async () => {
  const updates: boolean[] = [];
  const view = await render(Accordion, {
    props: { 'onUpdate:open': (next: boolean) => updates.push(next) },
    slots: { summary: () => 'Uncontrolled' },
  });
  const summary = view.getByText('Uncontrolled', { exact: true });
  const details = view.container.querySelector('details');
  if (!details) throw new Error('Expected a native details element');
  expect(details.open).toBe(false);

  await summary.click();
  await expect.poll(() => updates).toEqual([true]);
  expect(details.open).toBe(true);
  await summary.click();
  await expect.poll(() => updates).toEqual([true, false]);
  expect(details.open).toBe(false);
});

test.each([true, false])(
  'Accordion settles in a native name group when the second panel accepts open: %s',
  async (acceptOpen) => {
    const secondOpen = shallowRef(false);
    const firstUpdates: boolean[] = [];
    const secondUpdates: boolean[] = [];
    const view = await render(
      defineComponent(
        () => () =>
          h('div', [
            h(
              Accordion,
              {
                name: 'exclusive',
                open: true,
                'onUpdate:open': (next: boolean) => firstUpdates.push(next),
              },
              { summary: () => 'First' },
            ),
            h(
              Accordion,
              {
                name: 'exclusive',
                open: secondOpen.value,
                'onUpdate:open': (next: boolean) => {
                  secondUpdates.push(next);
                  if (next && acceptOpen) secondOpen.value = next;
                },
              },
              { summary: () => 'Second' },
            ),
          ]),
      ),
    );
    const [first, second] = view.container.querySelectorAll('details');
    if (!first || !second) throw new Error('Expected two native details elements');
    expect([first.open, second.open]).toEqual([true, false]);

    await view.getByText('Second', { exact: true }).click();
    await expect.poll(() => firstUpdates).toEqual([false]);
    expect(secondUpdates).toEqual([true]);
    expect([first.open, second.open]).toEqual([!acceptOpen, acceptOpen]);
  },
);
