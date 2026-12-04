import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import BlockquoteExample from '../../apps/docs/src/examples/react/blockquote';

test('keeps attribution outside the quoted text and matches its cite URL', async () => {
  const screen = await render(<BlockquoteExample />);
  const figure = screen.getByRole('figure');
  const quote = figure.getByRole('blockquote');
  const url = 'https://laws.e-gov.go.jp/law/321CONSTITUTION';
  expect(quote.element().textContent).toBe('すべて国民は、個人として尊重される。');
  await expect.element(quote).toHaveAttribute('cite', url);
  await expect.element(quote).toHaveStyle({
    borderLeft: '8px solid rgb(118, 118, 118)',
    paddingLeft: '24px',
    marginRight: '40px',
  });
  const source = figure.getByRole('link', { name: '日本国憲法 第十三条' });
  await expect.element(source).toHaveAttribute('href', url);
  expect(source.element().closest('figcaption')?.parentElement).toBe(figure.element());
});
