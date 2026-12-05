import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import { Divider } from '@dads-ui/vue/divider';
import DividerExample from '../../apps/docs/src/examples/vue/divider.vue';

test('Divider uses a native hr only for the thematic break and never adds a tab stop', async () => {
  const view = await render({
    render: () =>
      h('div', [h('button', '前へ'), h(DividerExample), h('a', { href: '#after' }, '次へ')]),
  });
  const thematic = view.getByRole('separator');
  expect(thematic.elements()).toHaveLength(1);
  expect(thematic.element().tagName).toBe('HR');
  await expect.element(thematic).not.toHaveAttribute('role');
  await expect.element(thematic).toHaveStyle({ borderTop: '1px solid rgb(148, 148, 148)' });

  const heading = view.getByRole('heading', { level: 2, name: '午後の相談会' }).element();
  expect(thematic.element().nextElementSibling).toBe(heading);
  const decorative = heading.nextElementSibling;
  expect(decorative?.tagName).toBe('DIV');
  expect(decorative).toBeEmptyDOMElement();
  expect(decorative).not.toHaveAttribute('role');
  expect(decorative).toHaveStyle({ borderTop: '2px dashed rgb(148, 148, 148)' });

  const previous = view.getByRole('button', { name: '前へ' });
  const next = view.getByRole('link', { name: '次へ' });
  await previous.click();
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(previous).toHaveFocus();
});

test('Divider updates its color, style and width without changing separator semantics', async () => {
  const view = await render(Divider, {
    props: { color: 'solid-gray-536', lineStyle: 'dashed', width: 3 },
  });
  const thematic = view.getByRole('separator');
  await expect.element(thematic).toHaveStyle({ borderTop: '3px dashed rgb(118, 118, 118)' });
  await expect.element(thematic).toHaveAttribute('data-color', 'solid-gray-536');
  await expect.element(thematic).toHaveAttribute('data-style', 'dashed');
  await expect.element(thematic).toHaveAttribute('data-width', '3');

  await view.rerender({ color: 'black', lineStyle: 'solid', width: 4 });
  await expect.element(thematic).toHaveStyle({ borderTop: '4px solid rgb(0, 0, 0)' });
  await expect.element(thematic).toHaveAttribute('data-color', 'black');
  await expect.element(thematic).toHaveAttribute('data-style', 'solid');
  await expect.element(thematic).toHaveAttribute('data-width', '4');
});

test('Divider forwards native attrs and lets caller classes override the recipe', async () => {
  const view = await render(Divider, {
    props: {
      lineStyle: 'dashed',
      width: 2,
      class: ['mt-4 border-t-4', { 'border-solid': true, 'border-t-dads-black': true }],
    },
    attrs: { id: 'section-break', 'aria-label': '午後の部', 'data-width': '1' },
  });
  const thematic = view.getByRole('separator', { name: '午後の部' });
  await expect.element(thematic).toHaveAttribute('id', 'section-break');
  await expect.element(thematic).toHaveAttribute('data-width', '2');
  await expect.element(thematic).toHaveStyle({
    borderTop: '4px solid rgb(0, 0, 0)',
    marginTop: '16px',
  });
});
