import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import Blockquote from '@dads-ui/vue/blockquote';
import BlockquoteExample from '../../app/vue/examples/blockquote.vue';

test('Blockquote example keeps the visible attribution and its link outside the quotation', async () => {
  const view = await render(BlockquoteExample);
  const figure = view.getByRole('figure');
  const quote = figure.getByRole('blockquote');
  const source = figure.getByRole('link', { name: '日本国憲法 第十三条' });
  const url = 'https://laws.e-gov.go.jp/law/321CONSTITUTION';

  expect(quote.element().tagName).toBe('BLOCKQUOTE');
  expect(quote.element().textContent).toBe('すべて国民は、個人として尊重される。');
  await expect.element(quote).toHaveAttribute('cite', url);
  await expect.element(quote).toHaveStyle({
    borderLeft: '8px solid rgb(118, 118, 118)',
    paddingLeft: '24px',
    marginRight: '40px',
  });
  await expect.element(source).toHaveAttribute('href', url);
  const caption = figure.element().lastElementChild;
  expect(caption?.tagName).toBe('FIGCAPTION');
  expect(quote.element().nextElementSibling).toBe(caption);
  expect(source.element().closest('cite')?.parentElement).toBe(caption);
  await userEvent.tab();
  await expect.element(source).toHaveFocus();
});

test('Blockquote is standalone without a citation and applies attrs, classes and slot edge spacing', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(Blockquote, {
    props: { class: ['pl-2', { 'custom-quote': true }] },
    attrs: {
      id: 'excerpt',
      'aria-label': 'Excerpt',
      'data-source': 'speech',
      onClick: (event: MouseEvent) => targets.push(event.currentTarget),
    },
    slots: {
      default: () => [
        h('p', { class: 'my-4' }, 'First paragraph'),
        h('p', { class: 'my-4' }, 'Last paragraph'),
      ],
    },
  });
  const quote = view.getByRole('blockquote');
  expect(quote.element().closest('figure')).toBeNull();
  await expect.element(quote).not.toHaveAttribute('cite');
  await expect.element(quote).toHaveAttribute('id', 'excerpt');
  await expect.element(quote).toHaveAttribute('data-source', 'speech');
  await expect.element(quote).toHaveAccessibleName('Excerpt');
  await expect.element(quote).toHaveClass('dads-blockquote', 'custom-quote');
  await expect.element(quote).not.toHaveClass('pl-6');
  await expect.element(quote).toHaveStyle({ paddingLeft: '8px' });
  await expect.element(quote.getByText('First paragraph')).toHaveStyle({
    marginTop: '0px',
    marginBottom: '16px',
  });
  await expect.element(quote.getByText('Last paragraph')).toHaveStyle({
    marginTop: '16px',
    marginBottom: '0px',
  });
  await quote.click();
  expect(targets).toEqual([quote.element()]);
});
