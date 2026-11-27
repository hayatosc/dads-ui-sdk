import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Image, ImageArea } from '@dads-ui/react/image';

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
