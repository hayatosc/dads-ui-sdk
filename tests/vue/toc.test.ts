import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h } from 'vue';
import Toc, { type TocItem } from '@dads-ui/vue/toc';
import TocExample from '../../apps/docs/src/examples/vue/toc.vue';

const headingName = 'このページの目次';

test('Toc names the example landmark and natively follows its nested heading links', async () => {
  const view = await render(TocExample);
  const nav = view.getByRole('navigation', { name: headingName });
  const title = nav.getByRole('heading', { name: headingName, level: 2 });
  expect(nav.element().tagName).toBe('NAV');
  expect(title.element().id).not.toBe('');
  await expect.element(nav).toHaveAttribute('aria-labelledby', title.element().id);
  await expect.element(nav).toHaveStyle({ borderStyle: 'solid', borderTopWidth: '1px' });
  await expect.element(title).toHaveStyle({ fontWeight: '400' });

  const links = nav.getByRole('link');
  const destinations = [
    { name: '申し込み方法', level: 2 },
    { name: '必要書類', level: 3 },
    { name: '問い合わせ先', level: 2 },
  ];
  expect(links.elements().map((item) => item.textContent)).toEqual(
    destinations.map(({ name }) => name),
  );
  for (const { name, level } of destinations) {
    const link = nav.getByRole('link', { name, exact: true });
    const heading = view.getByRole('heading', { name, level, exact: true }).element();
    expect(heading.id).not.toBe('');
    expect(document.querySelectorAll(`#${CSS.escape(heading.id)}`)).toHaveLength(1);
    await expect.element(link).toHaveAttribute('href', `#${encodeURIComponent(heading.id)}`);
  }

  const application = nav.getByRole('link', { name: '申し込み方法' });
  const nested = nav.getByRole('link', { name: '必要書類' });
  const contact = nav.getByRole('link', { name: '問い合わせ先' });
  expect(nested.element().closest('ul')?.parentElement).toBe(application.element().parentElement);
  await expect.element(nested).toHaveStyle({ textDecorationLine: 'underline' });

  const initialUrl = location.href;
  try {
    await userEvent.tab();
    await expect.element(application).toHaveFocus();
    await userEvent.tab();
    await expect.element(nested).toHaveFocus();
    await expect.element(nested).toHaveStyle({ outlineWidth: '4px' });
    await userEvent.keyboard('{Enter}');
    await expect.element(view.getByRole('heading', { name: '必要書類', level: 3 })).toHaveFocus();
    await expect.element(nested).toHaveAttribute('aria-current', 'location');
    expect(location.hash).toBe(`#${encodeURIComponent('必要書類')}`);

    await contact.click();
    await expect
      .element(view.getByRole('heading', { name: '問い合わせ先', level: 2 }))
      .toHaveFocus();
    await expect.element(contact).toHaveAttribute('aria-current', 'location');
    await expect.element(nested).not.toHaveAttribute('aria-current');

    history.back();
    await expect.element(nested).toHaveAttribute('aria-current', 'location');
    await expect.element(contact).not.toHaveAttribute('aria-current');
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('Toc distinguishes instances and only marks an item matching the current fragment', async () => {
  const targetId = 'permit%details';
  const branches: readonly TocItem[] = [
    {
      targetId: 'services',
      label: 'Services',
      items: [
        { targetId: 'permit', label: 'Permit', items: [{ targetId, label: 'Details', items: [] }] },
      ],
    },
  ];
  const initialUrl = location.href;
  try {
    history.replaceState(history.state, '', `#${encodeURIComponent(targetId)}`);
    const view = await render(
      defineComponent(
        () => () =>
          h('div', [
            h(Toc, {
              items: branches,
              heading: 'Services overview',
              level: 'h3',
              border: 'dotted',
              class: ['text-right'],
              id: 'service-navigation',
              'data-documents': 'permit',
            }),
            h(Toc, { items: [], heading: 'Related items', level: 'h4' }),
            h('h2', { id: 'services', tabindex: -1 }, 'Services'),
            h('h3', { id: 'permit', tabindex: -1 }, 'Permit'),
            h('h4', { id: targetId, tabindex: -1 }, 'Details'),
          ]),
      ),
    );
    const nav = view.getByRole('navigation', { name: 'Services overview' });
    const other = view.getByRole('navigation', { name: 'Related items' });
    const title = nav.getByRole('heading', { level: 3, name: 'Services overview' });
    const otherTitle = other.getByRole('heading', { level: 4, name: 'Related items' });
    const details = nav.getByRole('link', { name: 'Details' });
    const detailsItem = details.element().parentElement;
    expect(title.element().id).not.toBe(otherTitle.element().id);
    await expect.element(nav).toHaveAttribute('aria-labelledby', title.element().id);
    await expect.element(other).toHaveAttribute('aria-labelledby', otherTitle.element().id);
    await expect.element(nav).toHaveAttribute('id', 'service-navigation');
    await expect.element(nav).toHaveAttribute('data-documents', 'permit');
    await expect.element(nav).toHaveStyle({ borderStyle: 'dotted', textAlign: 'right' });
    await expect.element(other).not.toHaveAttribute('data-border');
    expect(nav.element().querySelectorAll('ul > li > ul > li > ul > li')).toHaveLength(1);
    expect(detailsItem?.querySelector('ul')).toBeNull();
    await expect.element(details).toHaveAttribute('aria-current', 'location');
    expect(nav.element().querySelectorAll('[aria-current]')).toHaveLength(1);
    expect(other.element().querySelectorAll('a')).toHaveLength(0);

    location.hash = '#unlisted';
    await expect.element(details).not.toHaveAttribute('aria-current');
    location.hash = `#${targetId}`;
    await expect.element(details).toHaveAttribute('aria-current', 'location');
    await view.getByRole('link', { name: 'Permit' }).click();
    await expect
      .element(nav.getByRole('link', { name: 'Permit' }))
      .toHaveAttribute('aria-current', 'location');
    location.hash = '#%GG';
    await expect
      .element(nav.getByRole('link', { name: 'Permit' }))
      .not.toHaveAttribute('aria-current');
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('Toc marks the native heading for a fragment with both an escape and a literal percent', async () => {
  const targetId = 'A/B%';
  const initialUrl = location.href;
  try {
    const view = await render(
      defineComponent(
        () => () =>
          h('div', [
            h(Toc, { items: [{ targetId, label: 'Mixed escapes' }] }),
            h('h2', { id: targetId, tabindex: -1 }, 'Mixed escapes'),
          ]),
      ),
    );
    const link = view.getByRole('link', { name: 'Mixed escapes' });
    await expect.element(link).not.toHaveAttribute('aria-current');

    location.hash = '#A%2FB%';
    await expect.element(view.getByRole('heading', { name: 'Mixed escapes' })).toHaveFocus();
    await expect.element(link).toHaveAttribute('aria-current', 'location');
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('Toc native links distinguish a literal ID from its percent-encoded spelling', async () => {
  const destinations = [
    { targetId: 'A/B', label: 'Slash', href: '#A/B' },
    { targetId: 'A%2FB', label: 'Escaped slash', href: '#A%2FB' },
    { targetId: 'A:~:B', label: 'Fragment directive syntax', href: '#A%3A~%3AB' },
  ];
  const initialUrl = location.href;
  try {
    const view = await render(
      defineComponent(
        () => () =>
          h('div', [
            h(Toc, { items: destinations }),
            ...destinations.map(({ targetId, label }) =>
              h('h2', { id: targetId, tabindex: -1 }, label),
            ),
          ]),
      ),
    );
    for (const { label, href } of destinations) {
      const link = view.getByRole('link', { name: label, exact: true });
      await expect.element(link).toHaveAttribute('href', href);
      await link.click();
      await expect.element(view.getByRole('heading', { name: label, exact: true })).toHaveFocus();
      await expect.element(link).toHaveAttribute('aria-current', 'location');
      expect(location.hash).toBe(href);
      expect(
        view.getByRole('navigation').element().querySelectorAll('[aria-current]'),
      ).toHaveLength(1);
    }
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});
