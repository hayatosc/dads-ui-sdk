import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { HeaderContainer } from '@dads-ui/vue/header-container';
import HeaderContainerExample from '../../apps/docs/src/examples/vue/header-container.vue';

const navigationName = '主な手続';

test('HeaderContainer keeps the same destinations across 48rem and skips the closed compact panel in tab order', async () => {
  await page.viewport(768, 640);
  const view = await render({
    render: () => [h(HeaderContainerExample), h('button', 'After header')],
  });
  const header = view.getByRole('banner');
  const brand = header.getByRole('link', { name: 'くらしの手続案内' });
  const persistent = header.getByRole('link', { name: '受付時間' });
  const utility = header.getByRole('link', { name: 'お問い合わせ' });
  const navigation = header.getByRole('navigation', { name: navigationName });
  const trigger = header.getByRole('button', { name: 'メニュー', exact: true });
  const close = header.getByRole('button', { name: '閉じる', exact: true });

  await expect.element(navigation).toBeVisible();
  await expect.element(header.getByRole('button')).not.toBeInTheDocument();
  expect(utility.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(
    navigation.element().getBoundingClientRect().top,
  );
  const wideNavigation = navigation.element();
  const wideBrand = brand.element();
  const persistentItem = persistent.element();
  const destinations = () =>
    header
      .getByRole('link')
      .all()
      .map((link) => link.element().getAttribute('href'));
  const wideDestinations = destinations();
  expect(wideDestinations).toEqual([
    '#city-services',
    '#city-hours',
    '#city-help',
    '#city-moving',
    '#city-family',
  ]);

  await page.viewport(767, 640);
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger.element().tagName).toBe('BUTTON');
  await expect.element(trigger).toHaveAttribute('type', 'button');
  await expect.element(trigger).toHaveStyle({ minHeight: '44px' });
  const panel = document.getElementById(trigger.element().getAttribute('aria-controls') ?? '');
  expect(panel).not.toBeNull();
  expect(wideNavigation.isConnected).toBe(false);
  expect(brand.element()).toBe(wideBrand);
  expect(persistent.element()).toBe(persistentItem);
  await expect.element(navigation).not.toBeInTheDocument();
  await expect.element(utility).not.toBeInTheDocument();

  await userEvent.tab();
  await expect.element(view.getByRole('combobox')).toHaveFocus();
  await userEvent.tab();
  await expect.element(brand).toHaveFocus();
  await userEvent.tab();
  await expect.element(persistent).toHaveFocus();
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await userEvent.tab();
  await expect.element(view.getByRole('button', { name: 'After header' })).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard('{Space}');
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  expect(panel?.contains(navigation.element())).toBe(true);
  expect(destinations()).toEqual(wideDestinations);
  const compactNavigation = navigation.element();
  await userEvent.tab();
  await expect.element(utility).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
  await expect.element(navigation).not.toBeInTheDocument();

  await page.viewport(768, 640);
  await expect.element(navigation).toBeVisible();
  await expect.poll(() => compactNavigation.isConnected).toBe(false);
  expect(destinations()).toEqual(wideDestinations);
});

test('HeaderContainer hydrates wide markup at 375px before switching to a closed compact panel', async () => {
  await page.viewport(375, 640);
  const root = {
    render: () =>
      h(HeaderContainer, null, {
        brand: () => h('a', { href: '#service' }, 'Service'),
        navigation: () => h('nav', { 'aria-label': 'Wide navigation' }),
        'mobile-navigation': () =>
          h('nav', { 'aria-label': 'Compact navigation' }, [
            h('a', { href: '#application' }, 'Application'),
          ]),
      }),
  };
  const container = document.createElement('div');
  document.body.append(container);
  const matchMedia = vi.spyOn(window, 'matchMedia');
  const warn = vi.spyOn(console, 'warn');
  const error = vi.spyOn(console, 'error');

  try {
    container.innerHTML = await renderToString(createSSRApp(root));
    const header = container.querySelector('header');
    const brand = container.querySelector('a');
    const wideNavigation = container.querySelector('nav[aria-label="Wide navigation"]');
    const panelId = wideNavigation?.closest('[id]')?.id;
    expect(header).not.toBeNull();
    expect(brand).not.toBeNull();
    expect(wideNavigation).not.toBeNull();
    expect(panelId).toBeTruthy();
    expect(container.querySelector('button')).toBeNull();
    expect(container.querySelector('nav[aria-label="Compact navigation"]')).toBeNull();
    expect(matchMedia).not.toHaveBeenCalled();

    const app = createSSRApp(root);
    app.mount(container);
    try {
      const trigger = page.getByRole('button', { name: 'メニュー', exact: true });
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger.element().getAttribute('aria-controls')).toBe(panelId);
      expect(container.querySelector('header')).toBe(header);
      expect(container.querySelector('a')).toBe(brand);
      expect(wideNavigation?.isConnected).toBe(false);
      const compact = page.getByRole('navigation', { name: 'Compact navigation' });
      await expect.element(compact).not.toBeInTheDocument();
      await trigger.click();
      await expect.element(compact.getByRole('link', { name: 'Application' })).toBeVisible();
      expect(matchMedia).toHaveBeenCalledExactlyOnceWith('(min-width: 48rem)');
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    } finally {
      app.unmount();
    }
  } finally {
    container.remove();
    matchMedia.mockRestore();
    warn.mockRestore();
    error.mockRestore();
  }
});

test('HeaderContainer slim puts navigation before utilities and honors native attrs and cancelled events', async () => {
  await page.viewport(375, 640);
  const submit = vi.fn((event: Event) => event.preventDefault());
  const view = await render({
    render: () =>
      h('form', { onSubmit: submit }, [
        h(
          HeaderContainer,
          {
            id: 'slim-header',
            class: ['rounded-none', { 'px-8': true }],
            layout: 'slim',
            menuLabel: 'Show links',
            closeLabel: 'Hide links',
            onKeydown: (event: KeyboardEvent) => {
              if (event.key === 'Escape') event.preventDefault();
            },
          },
          {
            brand: () => h('span', 'Service'),
            utilities: () => h('a', { href: '#contact' }, 'Contact'),
            navigation: () =>
              h(
                'a',
                { href: '#application', onClick: (event: MouseEvent) => event.preventDefault() },
                'Application',
              ),
          },
        ),
      ]),
  });
  const header = view.getByRole('banner');
  await expect.element(header).toHaveAttribute('id', 'slim-header');
  await expect.element(header).toHaveAttribute('data-layout', 'slim');
  await expect.element(header).toHaveStyle({ paddingInline: '32px' });

  await userEvent.tab();
  await expect.element(header.getByRole('button', { name: 'Show links' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  const close = header.getByRole('button', { name: 'Hide links' });
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  expect(submit).not.toHaveBeenCalled();
  await userEvent.tab();
  const application = header.getByRole('link', { name: 'Application' });
  await expect.element(application).toHaveFocus();
  await application.click();
  await userEvent.keyboard('{Escape}');
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  await expect.element(application).toHaveFocus();
  await userEvent.tab();
  const contact = header.getByRole('link', { name: 'Contact' });
  await expect.element(contact).toHaveFocus();

  await page.viewport(768, 640);
  await expect.element(header.getByRole('button')).not.toBeInTheDocument();
  expect(application.element().getBoundingClientRect().top).toBe(
    contact.element().getBoundingClientRect().top,
  );
  expect(application.element().getBoundingClientRect().right).toBeLessThan(
    contact.element().getBoundingClientRect().left,
  );
});

test('HeaderContainer preserves native modified activation and follows a genuine compact fragment link', async () => {
  await page.viewport(375, 640);
  const url = window.location.href;
  const view = await render(HeaderContainerExample);
  const header = view.getByRole('banner');
  const trigger = header.getByRole('button', { name: 'メニュー', exact: true });
  await trigger.click();
  const close = header.getByRole('button', { name: '閉じる', exact: true });
  const link = header.getByRole('link', { name: '子育て' });
  const anchor = link.element();
  const activations: { button: number; prevented: boolean }[] = [];
  function recordActivation(event: MouseEvent) {
    if (event.target === anchor) {
      activations.push({ button: event.button, prevented: event.defaultPrevented });
    }
  }
  document.addEventListener('click', recordActivation);
  document.addEventListener('auxclick', recordActivation);

  try {
    await link.click({ modifiers: ['Control'] });
    await link.click({ button: 'middle' });
    expect(activations).toEqual([
      { button: 0, prevented: false },
      { button: 1, prevented: false },
    ]);
    expect(window.location.href).toBe(url);
    await expect.element(close).toHaveAttribute('aria-expanded', 'true');

    await link.click();
    await expect.poll(() => window.location.hash).toBe('#city-family');
    await expect.element(view.getByRole('heading', { name: '子育て' })).toHaveFocus();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  } finally {
    document.removeEventListener('click', recordActivation);
    document.removeEventListener('auxclick', recordActivation);
    history.replaceState(null, '', url);
  }
});

test('HeaderContainer lets MobileMenu handle Escape first and disposes the modal on resize or unmount', async () => {
  await page.viewport(375, 640);
  const media = window.matchMedia('(min-width: 48rem)');
  const matchMedia = vi.spyOn(window, 'matchMedia').mockReturnValue(media);
  const addListener = vi.spyOn(media, 'addEventListener');
  const removeListener = vi.spyOn(media, 'removeEventListener');

  try {
    const view = await render(HeaderContainerExample);
    const header = view.getByRole('banner');
    const trigger = header.getByRole('button', { name: 'メニュー', exact: true });
    const close = header.getByRole('button', { name: '閉じる', exact: true });
    const opener = header.getByRole('button', { name: navigationName });
    const drawer = header.getByRole('dialog', { name: navigationName });
    const navigation = header.getByRole('navigation', { name: navigationName });
    await view.getByRole('combobox').selectOptions('mobile');
    await trigger.click();
    await expect.element(navigation).not.toBeInTheDocument();
    await opener.click();
    const firstDialog = drawer.element();
    expect(firstDialog.matches('dialog:modal')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.element(drawer).not.toBeInTheDocument();
    await expect.element(opener).toHaveFocus();
    await expect.element(close).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    await opener.click();
    expect(firstDialog.matches('dialog:modal')).toBe(true);
    await page.viewport(1024, 640);
    await expect.element(navigation).toBeVisible();
    await expect.poll(() => firstDialog.isConnected).toBe(false);
    expect(document.querySelector('dialog:modal')).toBeNull();

    await page.viewport(375, 640);
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
    await opener.click();
    expect(drawer.element()).not.toBe(firstDialog);
    expect(drawer.element().matches('dialog:modal')).toBe(true);

    await view.unmount();
    expect(document.querySelector('dialog:modal')).toBeNull();
    expect(addListener).toHaveBeenCalledExactlyOnceWith('change', expect.any(Function));
    expect(removeListener.mock.calls).toEqual(addListener.mock.calls);
  } finally {
    matchMedia.mockRestore();
    addListener.mockRestore();
    removeListener.mockRestore();
  }
});

test('HeaderContainer resets the open disclosure when the compact panel slots are removed', async () => {
  await page.viewport(375, 640);
  const view = await render(HeaderContainerExample);
  const header = view.getByRole('banner');
  const variant = view.getByRole('combobox');
  const trigger = header.getByRole('button', { name: 'メニュー', exact: true });
  const close = header.getByRole('button', { name: '閉じる', exact: true });
  const brand = header.getByRole('link', { name: 'くらしの手続案内' });

  await trigger.click();
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  const panelId = close.element().getAttribute('aria-controls') ?? '';
  await variant.selectOptions('brand');
  await expect.element(brand).toBeVisible();
  await expect.element(header.getByRole('button')).not.toBeInTheDocument();
  expect(document.getElementById(panelId)).toBeNull();

  await variant.selectOptions('utilities');
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect.element(header.getByRole('link', { name: 'お問い合わせ' })).toBeVisible();
  await expect.element(header.getByRole('navigation')).not.toBeInTheDocument();

  await variant.selectOptions('brand');
  brand.element().focus();
  await expect.element(brand).toHaveFocus();
  const keydown = vi.fn();
  document.addEventListener('keydown', keydown, { once: true });
  try {
    await userEvent.keyboard('{Escape}');
    expect(keydown).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ key: 'Escape', isTrusted: true, defaultPrevented: false }),
    );
    await expect.element(brand).toHaveFocus();
  } finally {
    document.removeEventListener('keydown', keydown);
  }
});
