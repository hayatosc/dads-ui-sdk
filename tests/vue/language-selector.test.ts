import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h } from 'vue';
import { LanguageSelector } from '@dads-ui/vue/language-selector';
import LanguageSelectorExample from '../../apps/docs/src/examples/vue/language-selector.vue';

const languages = [
  { locale: 'ja', name: '日本語', href: '#guide-ja' },
  { locale: 'en', name: 'English', href: '#guide-en' },
  { locale: 'ko', name: '한국어', href: '#guide-ko' },
] as const;

function observeKeydown(element: Element) {
  const events: KeyboardEvent[] = [];
  element.addEventListener('keydown', (event) => {
    if (event instanceof KeyboardEvent) events.push(event);
  });
  return events;
}

test('LanguageSelector leaves closed arrows alone and toggles with Enter and Space without moving focus', async () => {
  const view = await render(LanguageSelector, { props: { currentLocale: 'ja', languages } });
  const opener = view.getByRole('button', { name: 'Language', exact: true });
  const japanese = view.getByRole('link', { name: '日本語' });
  const events = observeKeydown(opener.element());

  await userEvent.tab();
  await expect.element(opener).toHaveFocus();
  for (const key of ['ArrowDown', 'ArrowUp']) {
    await userEvent.keyboard(`{${key}}`);
    expect(events.at(-1)).toMatchObject({ key, isTrusted: true, defaultPrevented: false });
    await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
    await expect.element(opener).toHaveFocus();
    await expect.element(japanese).not.toBeInTheDocument();
  }
  for (const key of ['{Enter}', ' ']) {
    await userEvent.keyboard(key);
    await expect.element(opener).toHaveAttribute('aria-expanded', 'true');
    await expect.element(opener).toHaveFocus();
    await expect.element(japanese).toBeVisible();
    await userEvent.keyboard(key);
    await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
    await expect.element(opener).toHaveFocus();
    await expect.element(japanese).not.toBeInTheDocument();
  }
});

test('LanguageSelector moves through open links with arrows and Home/End and restores opener focus on Escape', async () => {
  const view = await render(LanguageSelector, { props: { currentLocale: 'en', languages } });
  const opener = view.getByRole('button', { name: 'Language' });
  const japanese = view.getByRole('link', { name: '日本語' });
  const english = view.getByRole('link', { name: 'English' });
  const korean = view.getByRole('link', { name: '한국어' });
  await opener.click();
  for (const [key, target] of [
    ['ArrowDown', japanese],
    ['ArrowUp', korean],
    ['ArrowDown', japanese],
    ['ArrowDown', english],
    ['End', korean],
    ['Home', japanese],
  ] as const) {
    await userEvent.keyboard(`{${key}}`);
    await expect.element(target).toHaveFocus();
  }
  await userEvent.keyboard('{Escape}');
  await expect.element(opener).toHaveFocus();
  await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
  await userEvent.keyboard('{Enter}');
  await expect.element(korean).toBeVisible();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(korean).toHaveFocus();
});

test('LanguageSelector uses natural Tab order and dismisses when focus leaves or a user clicks outside', async () => {
  const view = await render(
    defineComponent({
      setup: () => () => [
        h(LanguageSelector, { currentLocale: 'ja', languages }),
        h('button', { type: 'button', style: { marginTop: '16rem' } }, 'After languages'),
      ],
    }),
  );
  const opener = view.getByRole('button', { name: 'Language', exact: true });
  const japanese = view.getByRole('link', { name: '日本語' });
  const english = view.getByRole('link', { name: 'English' });
  const korean = view.getByRole('link', { name: '한국어' });
  const after = view.getByRole('button', { name: 'After languages' });
  await opener.click();
  await userEvent.tab();
  await expect.element(japanese).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(opener).toHaveFocus();
  for (const target of [japanese, english, korean, after]) {
    await userEvent.tab();
    await expect.element(target).toHaveFocus();
  }
  await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
  await opener.click();
  await expect.element(english).toBeVisible();
  await after.click();
  await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
  await expect.element(after).toHaveFocus();
});

test('LanguageSelector keeps real link activation, matches only the current locale and forwards root attrs', async () => {
  const view = await render(
    defineComponent({
      setup: () => () => [
        h(LanguageSelector, {
          currentLocale: 'ja',
          languages,
          id: 'languages',
          class: ['text-start', { 'mt-2': true }],
        }),
        h('h2', { id: 'guide-en', tabindex: -1, lang: 'en' }, 'Visitor information'),
      ],
    }),
  );
  const opener = view.getByRole('button', { name: 'Language' });
  await expect.element(opener).toHaveAttribute('lang', 'en');
  await expect.element(opener).toHaveAttribute('type', 'button');
  await expect.element(opener).toHaveAttribute('aria-haspopup', 'dialog');
  expect(opener.element().closest('#languages')?.classList.value.split(' ')).toEqual(
    expect.arrayContaining(['text-start', 'mt-2']),
  );
  await opener.click();
  const panel = view.getByRole('dialog', { name: 'Language' });
  await expect.element(panel).toHaveAttribute('lang', 'en');
  expect(panel.element().getAttribute('aria-modal')).not.toBe('true');
  expect(opener.element().getAttribute('aria-controls')).toBe(panel.element().id);
  await expect.element(panel.getByRole('menu')).not.toBeInTheDocument();
  for (const { locale, name, href } of languages) {
    const link = panel.getByRole('link', { name, exact: true });
    await expect.element(link).toHaveAttribute('lang', locale);
    await expect.element(link).toHaveAttribute('hreflang', locale);
    await expect.element(link).toHaveAttribute('href', href);
    const indicator = link.element().querySelector('svg');
    expect(indicator?.getAttribute('aria-hidden')).toBe('true');
    if (locale === 'ja') {
      await expect.element(link).toHaveAttribute('aria-current', 'true');
      expect(indicator).toBeVisible();
    } else {
      expect(link.element().hasAttribute('aria-current')).toBe(false);
      expect(indicator).not.toBeVisible();
    }
  }

  const originalUrl = window.location.href;
  try {
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect.element(view.getByRole('heading', { name: 'Visitor information' })).toHaveFocus();
    expect(window.location.hash).toBe('#guide-en');
    await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});

test('LanguageSelector ignores empty or modified navigation and handles a single link with no current match', async () => {
  const emptyLanguages: readonly (typeof languages)[number][] = [];
  const view = await render(LanguageSelector, {
    props: { currentLocale: 'en', languages: emptyLanguages },
  });
  const opener = view.getByRole('button', { name: 'Language' });
  const events = observeKeydown(opener.element());
  await opener.click();
  await userEvent.keyboard('{ArrowDown}');
  expect(events.at(-1)?.defaultPrevented).toBe(false);
  await expect.element(opener).toHaveFocus();
  await view.rerender({ languages: [languages[0]] });
  const japanese = view.getByRole('link', { name: '日本語' });
  await expect.element(japanese).toBeVisible();
  expect(japanese.element().hasAttribute('aria-current')).toBe(false);
  await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}');
  expect(events.findLast((event) => event.key === 'ArrowUp')?.defaultPrevented).toBe(false);
  await expect.element(opener).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(japanese).toHaveFocus();
  const linkEvents = observeKeydown(japanese.element());
  await userEvent.keyboard('{ArrowDown}');
  expect(linkEvents.at(-1)?.defaultPrevented).toBe(true);
  await expect.element(japanese).toHaveFocus();
  await view.rerender({ currentLocale: 'ja' });
  await expect.element(japanese).toHaveAttribute('aria-current', 'true');
  await expect.element(japanese).toHaveFocus();
});

test.each([
  { query: '', locale: 'ja', autonym: '日本語', heading: '窓口のご案内' },
  { query: 'lang=unsupported', locale: 'ja', autonym: '日本語', heading: '窓口のご案内' },
  { query: 'lang=en', locale: 'en', autonym: 'English', heading: 'Visitor information' },
  { query: 'lang=ko', locale: 'ko', autonym: '한국어', heading: '창구 안내' },
])(
  'LanguageSelector example displays $locale for query "$query"',
  async ({ query, locale, autonym, heading }) => {
    const originalUrl = window.location.href;
    const url = new URL(originalUrl);
    url.search = query;
    window.history.replaceState(window.history.state, '', url);
    try {
      const view = await render(LanguageSelectorExample);
      await expect
        .element(view.getByRole('heading', { name: heading, level: 2 }))
        .toHaveAttribute('lang', locale);
      await view.getByRole('button', { name: 'Language' }).click();
      const current = view.getByRole('link', { name: autonym });
      await expect.element(current).toHaveAttribute('aria-current', 'true');
      await expect
        .element(current)
        .toHaveAttribute('href', `?component=language-selector&lang=${locale}`);
    } finally {
      window.history.replaceState(window.history.state, '', originalUrl);
    }
  },
);

test('the Vue language selector navigates to the English catalogue example', async () => {
  const originalUrl = window.location.href;
  const view = await render(LanguageSelectorExample);
  const trigger = view.getByRole('button', { name: 'Language' });
  const panel = view.getByRole('dialog', { name: 'Language' });
  const english = panel.getByRole('link', { name: 'English' });

  let navigatedHref: string | null = null;
  const interceptNavigation = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (anchor instanceof HTMLAnchorElement) {
      event.preventDefault();
      navigatedHref = anchor.getAttribute('href');
      window.history.pushState(null, '', anchor.href);
    }
  };
  window.addEventListener('click', interceptNavigation);
  try {
    await trigger.click();
    await english.click();
    expect(navigatedHref).toBe('?component=language-selector&lang=en');
    expect(window.location.search).toBe('?component=language-selector&lang=en');
    await view.unmount();

    const reloaded = await render(LanguageSelectorExample);
    const reloadedTrigger = reloaded.getByRole('button', { name: 'Language' });
    const reloadedPanel = reloaded.getByRole('dialog', { name: 'Language' });
    const reloadedEnglish = reloadedPanel.getByRole('link', { name: 'English' });
    await expect
      .element(reloaded.getByRole('heading', { level: 2, name: 'Visitor information' }))
      .toHaveAttribute('lang', 'en');
    await reloadedTrigger.click();
    await expect.element(reloadedEnglish).toHaveAttribute('aria-current', 'true');
    expect(reloadedPanel.element().querySelectorAll('[aria-current="true"]')).toHaveLength(1);
  } finally {
    window.removeEventListener('click', interceptNavigation);
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
