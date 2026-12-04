import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h, ref } from 'vue';
import Image, { ImageArea, ImageCaption } from '@dads-ui/vue/image';
import ImageExample from '../../apps/docs/src/examples/vue/image.vue';

const decorationSrc = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="12"><rect width="24" height="12"/></svg>')}`;

test('Image keeps the example alt, caption, responsive dimensions and native keyboard destination', async () => {
  const view = await render(ImageExample);
  view.container.style.width = '280px';
  const figure = view.getByRole('figure');
  const link = figure.getByRole('link', { name: '公園南口からの道順を読む' });
  const alt = '公園南口から北に延びる道の突き当たりに案内所があります。';
  const image = link.getByRole('img', { name: alt, exact: true });
  const caption = figure.getByText('図1　公園南口と案内所の位置');
  expect(figure.element().tagName).toBe('FIGURE');
  expect(caption.element().tagName).toBe('FIGCAPTION');
  expect(figure.element().lastElementChild).toBe(caption.element());
  await expect.element(caption).toHaveStyle({ borderTopStyle: 'dashed', paddingLeft: '24px' });
  await expect.element(image).toHaveAttribute('alt', alt);
  await expect
    .poll(() => {
      const element = image.element();
      return element instanceof HTMLImageElement
        ? [element.naturalWidth, element.clientWidth, element.clientHeight]
        : [];
    })
    .toEqual([420, 280, 120]);

  expect(link.element().tagName).toBe('A');
  await expect.element(link).toHaveAttribute('href', '#park-directions');
  await caption.hover();
  await userEvent.tab();
  await expect.element(link).toHaveFocus();
  await expect
    .poll(() => {
      const { outlineWidth, outlineOffset } = getComputedStyle(link.element());
      return [outlineWidth, outlineOffset];
    })
    .toEqual(['4px', '2px']);
  const originalUrl = location.href;
  try {
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#park-directions');
    expect(view.container.querySelector('#park-directions')).toHaveFocus();
  } finally {
    history.replaceState(null, '', originalUrl);
  }
});

test('Image and ImageArea preserve decoration, caller attrs, optional caption, and width and border controls', async () => {
  const unbordered = ref(false);
  const view = await render(Image, {
    props: { fullWidth: false, class: ['my-2', { 'text-left': true }] },
    attrs: { id: 'decoration', 'data-purpose': 'divider' },
    slots: {
      default: () =>
        h(
          ImageArea,
          { id: 'decoration-area', ...(unbordered.value ? { bordered: false } : {}) },
          () => h('img', { alt: '', src: decorationSrc, width: 24, height: 12 }),
        ),
    },
  });
  view.container.style.width = '96px';
  const figure = view.getByRole('figure');
  const area = figure.element().querySelector('#decoration-area');
  const decoration = area?.querySelector('img');
  if (!area || !decoration) throw new Error('Expected a native image inside the image area');
  await expect.element(figure).toHaveAttribute('id', 'decoration');
  await expect.element(figure).toHaveAttribute('data-purpose', 'divider');
  await expect.element(figure).toHaveClass('my-2', 'text-left');
  await expect.element(figure).not.toHaveAttribute('data-full-width');
  expect(figure.element().querySelector('figcaption')).toBeNull();
  expect(area.tagName).toBe('DIV');
  expect(area).toHaveAttribute('data-bordered', '');
  expect(area).toHaveStyle({ outlineWidth: '1px' });
  expect(decoration).toBeVisible();
  expect(decoration).toHaveAttribute('alt', '');
  expect(figure.getByRole('img').elements()).toHaveLength(0);
  expect(decoration.clientWidth).toBe(24);

  unbordered.value = true;
  await view.rerender({ fullWidth: true });
  await expect.element(figure).toHaveAttribute('data-full-width', '');
  await expect.element(figure).toHaveStyle({ width: '96px' });
  expect(area).not.toHaveAttribute('data-bordered');
  expect(area).toHaveStyle({ outlineStyle: 'none' });
  expect(decoration.clientWidth).toBe(96);
  expect(decoration.clientHeight).toBe(48);
});

test('ImageCaption keeps native attrs and caller classes for solid and borderless captions', async () => {
  const solid = ref(true);
  const view = await render(Image, {
    slots: {
      default: () => [
        h(ImageArea, {}, () => h('img', { alt: '', src: decorationSrc, width: 24, height: 12 })),
        h(
          ImageCaption,
          { id: 'image-caption', class: 'px-2', captionStyle: solid.value ? 'solid' : 'none' },
          () => 'Area illustration',
        ),
      ],
    },
  });
  const caption = view.getByRole('figure').getByText('Area illustration');
  await expect.element(caption).toHaveAttribute('id', 'image-caption');
  await expect.element(caption).toHaveStyle({ borderTopStyle: 'solid', paddingLeft: '8px' });
  solid.value = false;
  await expect.element(caption).toHaveAttribute('data-style', 'none');
  await expect.element(caption).toHaveStyle({ borderTopWidth: '0px' });
});
