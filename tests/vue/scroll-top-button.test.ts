import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import ScrollTopButton from '@dads-ui/vue/scroll-top-button';
import ScrollTopButtonExample from '../../vue/examples/scroll-top-button.vue';

const defaultLabel = 'ページの先頭へ戻る';

test('ScrollTopButton example marks the named control as legacy and keeps it in the page flow', async () => {
  const view = await render(ScrollTopButtonExample);
  await expect.element(view.getByText(/既存画面の保守用/)).toBeVisible();
  const button = view.getByRole('button', { name: defaultLabel, exact: true });
  expect(button.element().tagName).toBe('BUTTON');
  expect(button.element().querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  await expect.element(button).toHaveAttribute('type', 'button');
  await expect.element(button).toHaveStyle({ width: '56px', height: '56px', position: 'static' });
});

test.each(['{Enter}', ' '])(
  'ScrollTopButton returns focus and scroll position on native activation with %j',
  async (key) => {
    await page.viewport(390, 480);
    const view = await render(ScrollTopButtonExample);
    const heading = view.getByRole('heading', { level: 2, name: '資料の読み方' });
    const button = view.getByRole('button', { name: defaultLabel, exact: true });
    await userEvent.tab(); // Native index disclosure.
    await userEvent.tab();
    await expect.element(button).toHaveFocus();
    await expect.element(button).toHaveStyle({ outlineStyle: 'solid', outlineWidth: '4px' });
    await expect.poll(() => window.scrollY).toBeGreaterThan(100);
    const root = document.documentElement;
    const scrollBehavior = root.style.scrollBehavior;
    try {
      root.style.scrollBehavior = 'smooth';
      await userEvent.keyboard(key);
      expect(window.scrollY).toBe(0);
      await expect.element(heading).toHaveFocus();
      await expect.element(heading).toBeInViewport();
    } finally {
      root.style.scrollBehavior = scrollBehavior;
    }
  },
);

test.each([
  {
    state: 'boolean ARIA-disabled',
    attrs: { 'aria-disabled': true },
    ariaDisabled: 'true',
    focusable: true,
  },
  {
    state: 'string ARIA-disabled',
    attrs: { 'aria-disabled': 'true' },
    ariaDisabled: 'true',
    focusable: true,
  },
  { state: 'native disabled', attrs: { disabled: '' }, ariaDisabled: null, focusable: false },
])(
  'ScrollTopButton cannot be activated with $state',
  async ({ attrs, ariaDisabled, focusable }) => {
    const topTarget = document.createElement('h2');
    topTarget.tabIndex = -1;
    const spacer = document.createElement('div');
    spacer.style.height = '200vh';
    document.body.append(topTarget, spacer);
    try {
      const view = await render(ScrollTopButton, { props: { topTarget }, attrs });
      const button = view.getByRole('button', { name: defaultLabel, exact: true }).element();
      if (!(button instanceof HTMLButtonElement)) throw new Error('Expected a native button');
      window.scrollTo({ top: 300, behavior: 'instant' });
      const focused = document.activeElement;
      expect(window.scrollY).toBeGreaterThan(100);

      button.focus();
      // DADS keeps an aria-disabled control in the tab order; native disabled does not.
      expect(document.activeElement).toBe(focusable ? button : focused);
      // Focusing may scroll the button into view; activation must not scroll further.
      const scrollY = window.scrollY;
      await userEvent.keyboard('{Enter}');
      button.click();
      expect(document.activeElement).toBe(focusable ? button : focused);
      expect(window.scrollY).toBe(scrollY);
      expect(button.hasAttribute('disabled')).toBe(!focusable);
      expect(button.getAttribute('aria-disabled')).toBe(ariaDisabled);
    } finally {
      topTarget.remove();
      spacer.remove();
    }
  },
);

test('ScrollTopButton accepts native attrs and still scrolls when its target is missing', async () => {
  const targets: (EventTarget | null)[] = [];
  const spacer = document.createElement('div');
  spacer.style.height = '200vh';
  document.body.append(spacer);
  try {
    const view = await render(ScrollTopButton, {
      props: { topTarget: null, label: '記事の先頭へ戻る', class: ['size-16', { 'mt-4': true }] },
      attrs: {
        id: 'back-to-start',
        'aria-disabled': 'false',
        'data-action': 'scroll-top',
        onClick: (event: MouseEvent) => targets.push(event.currentTarget),
      },
    });
    const button = view.getByRole('button', { name: '記事の先頭へ戻る', exact: true });
    await expect.element(button).toHaveAttribute('id', 'back-to-start');
    await expect.element(button).toHaveAttribute('aria-disabled', 'false');
    await expect.element(button).toHaveAttribute('data-action', 'scroll-top');
    await expect.element(button).toHaveClass('dads-scroll-top-button', 'mt-4');
    await expect.element(button).toHaveStyle({ width: '64px', height: '64px' });
    await userEvent.tab();
    await expect.element(button).toHaveFocus();
    window.scrollTo({ top: 300, behavior: 'instant' });
    expect(window.scrollY).toBeGreaterThan(100);
    await userEvent.keyboard('{Enter}');
    expect(window.scrollY).toBe(0);
    await expect.element(button).toHaveFocus();
    expect(targets).toEqual([button.element()]);
  } finally {
    spacer.remove();
  }
});
