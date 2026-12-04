import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Image, ImageArea } from '@dads-ui/react/image';
import ImageExample from '../../apps/docs/src/examples/react/image';

test('keeps a decorative image visible without exposing an image name or role', async () => {
  const screen = await render(
    <Image>
      <ImageArea>
        <img
          alt=""
          width={32}
          height={4}
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='4'%3E%3Crect width='32' height='4'/%3E%3C/svg%3E"
        />
      </ImageArea>
    </Image>,
  );
  const figure = screen.getByRole('figure');
  const decoration = figure.element().querySelector('img');
  expect(decoration).toBeVisible();
  expect(decoration).toHaveAttribute('alt', '');
  expect(figure.getByRole('img').elements()).toHaveLength(0);
});

test('keeps a responsive linked image, its caption, and keyboard destination usable on mobile', async () => {
  const { innerWidth: originalWidth, innerHeight: originalHeight } = window;
  const originalUrl = window.location.href;
  try {
    await page.viewport(375, 740);
    const screen = await render(
      <main>
        <ImageExample />
      </main>,
    );
    const main = screen.getByRole('main');
    const figure = main.getByRole('figure').filter({ hasText: '公園南口と案内所の位置' });
    const caption = figure.element().querySelector('figcaption');
    if (!caption) throw new Error('Expected a figcaption');
    expect(caption).toHaveStyle({ borderTopStyle: 'dashed', paddingLeft: '24px' });
    const link = figure.getByRole('link', { name: '公園南口からの道順を読む' });
    const img = link.getByRole('img', { name: /道の突き当たり/ });
    await expect
      .poll(() => {
        const el = img.element();
        return (
          el instanceof HTMLImageElement &&
          el.complete &&
          el.naturalWidth === 420 &&
          el.getBoundingClientRect().right <= window.innerWidth
        );
      })
      .toBe(true);
    await userEvent.tab();
    await expect.element(link).toHaveFocus();
    await expect.element(link).toHaveStyle({ outlineWidth: '4px' });
    await userEvent.keyboard('{Enter}');
    const destination = main.element().querySelector('#park-directions');
    if (!(destination instanceof HTMLElement)) {
      throw new Error('Expected #park-directions destination');
    }
    await expect.element(destination).toHaveFocus();
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
    await page.viewport(originalWidth, originalHeight);
  }
});
