import { test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Carousel } from '@dads-ui/react/carousel';
import { Tab } from '@dads-ui/react/tab';
import { expectIgnoredAlternateArrow } from '../alternate-arrow';

test('React application Tab ignores handled, modified and IME alternate arrows', async () => {
  const items = ['First', 'Second'].map((label) => ({ value: label, label, panel: label }));
  const view = await render(<Tab mode="application" label="Sections" items={items} />);
  const first = view.getByRole('tab', { name: 'First' });
  first.element().focus();
  await expectIgnoredAlternateArrow(first.element(), 'ArrowDown');
});

test('React Carousel ignores handled, modified and IME alternate arrows', async () => {
  await page.viewport(1400, 900);
  const slides = ['One', 'Two'].map((id) => ({
    id,
    alt: id,
    src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"/>')}`,
    width: 200,
    height: 100,
  }));
  const view = await render(<Carousel heading="Gallery" slides={slides} />);
  const first = view.getByRole('tab', { name: 'スライド1', exact: true });
  first.element().focus();
  await expectIgnoredAlternateArrow(first.element(), 'ArrowDown');
});
