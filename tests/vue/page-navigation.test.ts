import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref } from 'vue';
import PageNavigation from '@dads-ui/vue/page-navigation';
import PageNavigationExample from '../../app/vue/examples/page-navigation.vue';

const href = (page: number) => `?component=page-navigation&page=${page}`;

test.each([
  { page: 1, topic: '必要書類について', previous: false, next: true },
  { page: 2, topic: '受付時間について', previous: true, next: true },
  { page: 3, topic: '会場について', previous: true, next: false },
])(
  'PageNavigation example marks page $page and offers only real adjacent destinations',
  async ({ page, topic, previous, next }) => {
    const originalUrl = window.location.href;
    window.history.replaceState(window.history.state, '', href(page));
    try {
      const view = await render(PageNavigationExample);
      await expect
        .element(view.getByRole('heading', { name: `よくある質問：${topic}` }))
        .toBeVisible();
      const nav = view.getByRole('navigation', { name: '質問のページ' });
      const prevLink = nav.getByRole('link', { name: '前のページ' });
      const nextLink = nav.getByRole('link', { name: '次のページ' });
      const current = nav.getByText(String(page), { exact: true });
      await expect.element(current).toHaveAttribute('aria-current', 'page');
      expect(current.element().parentElement?.textContent).toBe(`${page} / 3`);
      for (const [link, destination] of [
        [prevLink, previous ? page - 1 : null],
        [nextLink, next ? page + 1 : null],
      ] as const) {
        if (destination === null) {
          await expect.element(link).not.toBeInTheDocument();
        } else {
          await expect.element(link).toHaveAttribute('href', href(destination));
          await expect.element(link).not.toHaveAttribute('aria-current');
          await expect.element(link).toHaveStyle({ minHeight: '56px' });
        }
      }
    } finally {
      window.history.replaceState(window.history.state, '', originalUrl);
    }
  },
);

test('PageNavigation leaves activation to a native link and does not update the page model in link mode', async () => {
  const updates: number[] = [];
  const clickedLandmarks: EventTarget[] = [];
  const view = await render(
    defineComponent({
      setup: () => () => [
        h(PageNavigation, {
          label: 'Search results',
          page: 1,
          pageCount: 2,
          getHref: (target) => `#results-${target}`,
          'onUpdate:page': (page) => updates.push(page),
          onClick: ({ currentTarget }) => {
            if (currentTarget) clickedLandmarks.push(currentTarget);
          },
          id: 'search-pagination',
          'aria-describedby': 'search-summary',
          'data-area': 'search',
          class: ['text-left', { 'gap-8': true }],
        }),
        h('p', { id: 'search-summary' }, 'Two pages of search results'),
        h('h2', { id: 'results-2', tabindex: -1 }, 'Results on page 2'),
      ],
    }),
  );
  const nav = view.getByRole('navigation', { name: 'Search results' });
  await expect.element(nav).toHaveAttribute('id', 'search-pagination');
  await expect.element(nav).toHaveAccessibleDescription('Two pages of search results');
  await expect.element(nav).toHaveAttribute('data-area', 'search');
  await expect.element(nav).toHaveClass('dads-page-navigation', 'gap-8', 'text-left');
  const next = nav.getByRole('link', { name: '次のページ', exact: true });
  await expect.element(next).toHaveTextContent('次のページ');
  await expect.element(next).toHaveAttribute('href', '#results-2');
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await expect.element(next).toHaveStyle({
    outlineStyle: 'solid',
    outlineWidth: '4px',
    outlineOffset: '2px',
  });
  const originalUrl = window.location.href;
  try {
    await userEvent.keyboard('{Enter}');
    await expect.element(view.getByRole('heading', { name: 'Results on page 2' })).toHaveFocus();
    expect(window.location.hash).toBe('#results-2');
    expect(clickedLandmarks).toEqual([nav.element()]);
    expect(updates).toEqual([]);
    await expect
      .element(nav.getByText('1', { exact: true }))
      .toHaveAttribute('aria-current', 'page');
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});

test('PageNavigation buttons update v-model and move focus only when the focused step is removed', async () => {
  const updates: number[] = [];
  const view = await render(
    defineComponent({
      setup() {
        const page = ref(1);
        return () => [
          h('h2', `Results on page ${page.value}`),
          h(PageNavigation, {
            label: 'Search results',
            page: page.value,
            pageCount: 3,
            'onUpdate:page': (next) => {
              updates.push(next);
              page.value = next;
            },
          }),
        ];
      },
    }),
  );
  const nav = view.getByRole('navigation', { name: 'Search results' });
  const previous = nav.getByRole('button', { name: '前のページ' });
  const next = nav.getByRole('button', { name: '次のページ' });
  await expect.element(previous).not.toBeInTheDocument();
  await expect.element(next).toHaveAttribute('type', 'button');
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(view.getByRole('heading', { name: 'Results on page 2' })).toBeVisible();
  await expect.element(next).toHaveFocus();
  await expect.element(nav.getByText('2', { exact: true })).toHaveAttribute('aria-current', 'page');
  const counter = nav.element().querySelector('[aria-live="polite"]');
  expect(counter?.getAttribute('aria-atomic')).toBe('true');
  expect(counter?.textContent).toBe('2 / 3');

  await userEvent.keyboard(' ');
  await expect.element(view.getByRole('heading', { name: 'Results on page 3' })).toBeVisible();
  await expect.element(next).not.toBeInTheDocument();
  await expect.element(previous).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(previous).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(previous).not.toBeInTheDocument();
  await expect.element(next).toHaveFocus();
  expect(updates).toEqual([2, 3, 2, 1]);
});

test.each(['Next', 'outside'])(
  'PageNavigation handles a shrinking page count while focus is on %s',
  async (focused) => {
    const view = await render(
      defineComponent({
        props: { pageCount: { type: Number, required: true } },
        setup: (props) => () => [
          h(PageNavigation, { label: 'Search results', page: 2, pageCount: props.pageCount }),
          h('button', { type: 'button' }, 'Outside navigation'),
        ],
      }),
      { props: { pageCount: 3 } },
    );
    const outside = view.getByRole('button', { name: 'Outside navigation' });
    const nav = view.getByRole('navigation', { name: 'Search results' });
    const previous = nav.getByRole('button', { name: '前のページ' });
    const next = nav.getByRole('button', { name: '次のページ' });
    await userEvent.tab();
    await userEvent.tab();
    await expect.element(next).toHaveFocus();
    if (focused === 'outside') {
      await userEvent.tab();
      await expect.element(outside).toHaveFocus();
    }

    await view.rerender({ pageCount: 2 });

    await expect.element(next).not.toBeInTheDocument();
    await expect.element(focused === 'Next' ? previous : outside).toHaveFocus();
  },
);

test('PageNavigation restores focus when the parent applies a requested page later', async () => {
  const requestedPages: number[] = [];
  const view = await render(PageNavigation, {
    props: {
      label: 'Search results',
      page: 2,
      pageCount: 3,
      'onUpdate:page': (next) => requestedPages.push(next),
    },
  });
  const nav = view.getByRole('navigation', { name: 'Search results' });
  const previous = nav.getByRole('button', { name: '前のページ' });
  const next = nav.getByRole('button', { name: '次のページ' });
  await userEvent.tab();
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(requestedPages).toEqual([3]);
  await expect.element(next).toHaveFocus();

  await view.rerender({ page: 3 });

  await expect.element(next).not.toBeInTheDocument();
  await expect.element(previous).toHaveFocus();
});

test.each(['button', 'link'] as const)(
  'PageNavigation does not pass unsupported SDK attrs into pagination state in %s mode',
  async (mode) => {
    const updates: number[] = [];
    const sdkOnlyAttrs = { disabled: true };
    const view = await render(PageNavigation, {
      props: {
        ...sdkOnlyAttrs,
        label: 'Search results',
        page: 1,
        pageCount: 2,
        ...(mode === 'link' ? { getHref: href } : {}),
        'onUpdate:page': (next) => updates.push(next),
      },
    });
    const nav = view.getByRole('navigation', { name: 'Search results' });
    const next = nav.getByRole(mode, { name: '次のページ' });
    await expect.element(nav).not.toHaveAttribute('data-disabled');
    await expect.element(next).not.toHaveAttribute('aria-disabled');
    if (mode === 'button') {
      await userEvent.tab();
      await expect.element(next).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(updates).toEqual([2]);
    } else {
      await expect.element(next).toHaveAttribute('href', href(2));
    }
  },
);

test('PageNavigation labels icon-only controls and clamps the current page to the available range', async () => {
  const view = await render(PageNavigation, {
    props: {
      label: 'Archive pages',
      page: 10_000,
      pageCount: 9_999,
      getHref: href,
      variant: 'arrow',
      previousLabel: 'Newer results',
      nextLabel: 'Older results',
    },
  });
  const nav = view.getByRole('navigation', { name: 'Archive pages' });
  const current = nav.getByText('9,999', { exact: true });
  await expect.element(current).toHaveAttribute('aria-current', 'page');
  expect(current.element().parentElement?.textContent).toBe('9,999 / 9,999');
  const previous = nav.getByRole('link', { name: 'Newer results' });
  await expect.element(previous).toHaveAttribute('href', href(9_998));
  expect(previous.element().textContent).toBe('');
  await expect.element(previous).toHaveStyle({ width: '44px', height: '44px' });
  expect(previous.element().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  await expect.element(nav.getByRole('link', { name: 'Older results' })).not.toBeInTheDocument();
});

test.each([0, 1])('PageNavigation omits the landmark when pageCount is %i', async (pageCount) => {
  const view = await render(PageNavigation, {
    props: { label: 'Search results', page: 1, pageCount },
  });
  await expect.element(view.getByRole('navigation')).not.toBeInTheDocument();
});
