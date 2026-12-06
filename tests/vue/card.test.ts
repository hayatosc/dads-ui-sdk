import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h } from 'vue';
import { Card, CardContent, CardTitle } from '@dads-ui/vue/card';
import CardExample from '../../apps/docs/src/examples/vue/card.vue';

test.each([
  ['[&>*]:min-w-8', '32px'],
  ['*:min-w-8', '0px'],
])('CardContent preserves selector priority for %s', async (override, minWidth) => {
  const view = await render({
    render: () => h(CardContent, { class: override }, { default: () => h('div', 'Card child') }),
  });
  await expect.element(view.getByText('Card child')).toHaveStyle({ minWidth });
});

test('Card groups its subject and gives each destination one native keyboard stop', async () => {
  const view = await render(CardExample);
  const card = view.getByRole('article', { name: '里山の観察会' });
  const primary = card.getByRole('link', { name: '里山の観察会', exact: true });
  const footer = card.getByRole('link', { name: '集合場所を確認する' });
  const title = primary.getByRole('heading', { level: 2, name: '里山の観察会' });

  await expect.element(card).toHaveAccessibleDescription('案内人と一緒に春の草花を探します。');
  await expect.element(card).toHaveStyle({ borderRadius: '16px' });
  await expect.element(title).toHaveStyle({ fontSize: '20px', textDecorationLine: 'underline' });
  const image = primary.element().querySelector('img');
  expect(image?.getAttribute('alt')).toBe('');
  await expect.poll(() => image?.naturalWidth).toBeGreaterThan(0);
  expect(card.element().querySelectorAll('a[href="#walk-details"]')).toHaveLength(1);
  expect(footer.element().closest('footer')).not.toBeNull();
  expect(primary.element().contains(footer.element())).toBe(false);

  const initialUrl = location.href;
  try {
    await userEvent.tab();
    await expect.element(primary).toHaveFocus();
    await expect.element(primary).toHaveStyle({ outlineWidth: '4px' });
    await userEvent.tab();
    await expect.element(footer).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(document.activeElement?.id).toBe('meeting-point');

    await userEvent.tab({ shift: true });
    await expect.element(footer).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(primary).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(document.activeElement?.id).toBe('walk-details');
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('Card supports a plain subject without media and preserves native attrs and class overrides', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(
          Card,
          {
            'aria-labelledby': 'notice-title',
            'data-notice': 'schedule',
            class: ['rounded-none', { 'text-left': true }],
            onClick: (event: MouseEvent) => targets.push(event.currentTarget),
          },
          {
            default: () => [
              h(CardTitle, { id: 'notice-title', level: 'h3' }, () => '開催日のお知らせ'),
              h(CardContent, null, () => h('p', '開催日は五月十日です。')),
            ],
          },
        ),
    ),
  );
  const card = view.getByRole('article', { name: '開催日のお知らせ' });
  const title = card.getByRole('heading', { name: '開催日のお知らせ', level: 3 });
  await expect.element(card).toHaveAttribute('data-notice', 'schedule');
  await expect.element(card).toHaveStyle({ borderRadius: '0px', textAlign: 'left' });
  await expect.element(card.getByText('開催日は五月十日です。')).toBeVisible();
  expect(card.element().querySelector('a,img,footer')).toBeNull();
  await title.click();
  expect(targets).toEqual([card.element()]);
});
