import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import {
  MegaMenu,
  MegaMenuDirectLink,
  MegaMenuLink,
  MegaMenuSection,
} from '@dads-ui/vue/mega-menu';
import MegaMenuExample from '../../apps/docs/src/examples/vue/mega-menu.vue';

const navigationName = '手続メニュー';

test('MegaMenu opens deliberately and lets the SDK move focus among panel and top-level destinations', async () => {
  await page.viewport(1024, 800);
  const view = await render(MegaMenuExample);
  const nav = view.getByRole('navigation', { name: navigationName });
  const trigger = nav.getByRole('button', { name: '窓口案内' });
  const certificates = nav.getByRole('button', { name: '証明書の申請' });
  const overview = nav.getByRole('link', { name: '窓口案内の概要' });
  const assistance = nav.getByRole('link', { name: '相談窓口' });

  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  try {
    await trigger.hover();
    await vi.advanceTimersByTimeAsync(1000);
  } finally {
    vi.useRealTimers();
  }
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(overview).not.toBeInTheDocument();
  expect(trigger.element().tagName).toBe('BUTTON');
  await expect.element(trigger).toHaveAttribute('type', 'button');
  expect(trigger.element().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');

  trigger.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
  const content = document.getElementById(trigger.element().getAttribute('aria-controls') ?? '');
  expect(content?.contains(overview.element())).toBe(true);
  expect(
    Array.from(content?.querySelectorAll('a[href]') ?? [], (link) => link.getAttribute('href')),
  ).toEqual(['#visiting', '#reception', '#access', '#floor']);
  await userEvent.tab();
  await expect.element(overview).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(nav.getByRole('link', { name: '受付時間' })).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(overview).not.toBeInTheDocument();

  await userEvent.keyboard('{ArrowRight}');
  await expect.element(certificates).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  const certificateOverview = nav.getByRole('link', { name: '証明書の申請の概要' });
  await expect.element(certificateOverview).toHaveFocus();
  expect(
    nav
      .getByRole('link')
      .all()
      .map((link) => link.element().getAttribute('href')),
  ).toEqual(['#assistance', '#certificates', '#residence', '#tax']);

  const originalUrl = location.href;
  try {
    await userEvent.keyboard('{Enter}');
    await expect.element(view.getByRole('heading', { name: '証明書の申請' })).toHaveFocus();
    expect(location.hash).toBe('#certificates');
    await expect.element(certificates).toHaveAttribute('aria-expanded', 'false');
    await certificates.click();
    await nav.getByRole('link', { name: '住民票' }).click();
    await expect.element(view.getByRole('heading', { name: '住民票' })).toHaveFocus();
    expect(location.hash).toBe('#residence');
    await expect.element(certificates).toHaveAttribute('aria-expanded', 'false');
    assistance.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(view.getByRole('heading', { name: '相談窓口' })).toHaveFocus();
    expect(location.hash).toBe('#assistance');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('MegaMenu forwards native attributes and honors cancelled link activation', async () => {
  const cancel = vi.fn((event: MouseEvent) => event.preventDefault());
  const view = await render(() =>
    h(MegaMenu, { id: 'services-menu', class: ['mt-8', { 'text-left': true }] }, () => [
      h(
        MegaMenuSection,
        { label: 'Services', overviewHref: '#overview', overviewLabel: 'Overview', class: 'p-4' },
        () =>
          h(
            MegaMenuLink,
            {
              id: 'forms',
              class: 'font-bold',
              href: '#forms',
              current: true,
              closeOnSelect: false,
              onClick: cancel,
            },
            () => 'Forms',
          ),
      ),
      h(MegaMenuDirectLink, { href: '/help', class: 'min-h-12', target: '_blank' }, () => 'Help'),
    ]),
  );
  const nav = view.getByRole('navigation', { name: 'メインメニュー' });
  const trigger = nav.getByRole('button', { name: 'Services' });
  const forms = nav.getByRole('link', { name: 'Forms' });
  const help = nav.getByRole('link', { name: 'Help' });
  await expect.element(nav).toHaveAttribute('id', 'services-menu');
  await expect.element(nav).toHaveClass('mt-8', 'text-left');
  await expect.element(help).toHaveAttribute('target', '_blank');
  await expect.element(help).toHaveStyle({ minHeight: '48px' });
  await trigger.click();
  await expect.element(forms).toHaveAttribute('aria-current', 'page');
  await expect.element(forms).toHaveAttribute('id', 'forms');
  await expect.element(forms).toHaveClass('font-bold');
  expect(forms.element().parentElement?.tagName).toBe('LI');
  expect(
    forms.element().closest('[data-slot="navigation-menu-content"]')?.classList.contains('p-4'),
  ).toBe(true);
  const originalUrl = location.href;
  await forms.click();
  expect(cancel).toHaveBeenCalledOnce();
  expect(location.href).toBe(originalUrl);
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
});

test('MegaMenu example disposes wide and compact DOM and keeps the signed-in and child links usable', async () => {
  await page.viewport(1024, 800);
  const view = await render(MegaMenuExample);
  const nav = view.getByRole('navigation', { name: navigationName });
  const trigger = nav.getByRole('button', { name: '窓口案内' });
  const account = view.getByRole('link', { name: 'マイページ' });
  const desktopNav = nav.element();
  const accountLink = account.element();
  await trigger.click();
  const overview = nav.getByRole('link', { name: '窓口案内の概要' });
  await expect.element(overview).toBeVisible();
  const desktopPanel = overview.element().closest('[data-slot="navigation-menu-viewport"]');
  expect(desktopPanel).not.toBeNull();

  await page.viewport(375, 812);
  const compactTrigger = view.getByRole('button', { name: 'メニュー', exact: true });
  await expect.element(compactTrigger).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => desktopNav.isConnected).toBe(false);
  await expect.poll(() => desktopPanel?.isConnected).toBe(false);
  expect(account.element()).toBe(accountLink);
  await expect.element(nav).not.toBeInTheDocument();
  await compactTrigger.click();
  const compactNav = nav.element();
  expect(nav.getByRole('button').elements()).toHaveLength(0);
  expect(
    nav
      .getByRole('link')
      .all()
      .map((link) => link.element().getAttribute('href')),
  ).toEqual([
    '#visiting',
    '#reception',
    '#access',
    '#floor',
    '#certificates',
    '#residence',
    '#tax',
    '#assistance',
  ]);

  const originalUrl = location.href;
  try {
    await nav.getByRole('link', { name: '住民票' }).click();
    await expect.element(view.getByRole('heading', { name: '住民票' })).toHaveFocus();
    expect(location.hash).toBe('#residence');
    await expect.element(compactTrigger).toHaveAttribute('aria-expanded', 'false');
    await compactTrigger.click();
    await page.viewport(1024, 800);
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(() => compactNav.isConnected).toBe(false);
    expect(nav.element()).not.toBe(desktopNav);
    await expect.element(overview).not.toBeInTheDocument();
    await account.click();
    await expect.element(view.getByRole('heading', { name: 'マイページ' })).toHaveFocus();
    expect(location.hash).toBe('#account');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('Vue MegaMenu uses a shared viewport anchored to the whole navigation list', async () => {
  await page.viewport(1280, 1000);
  try {
    const view = await render(MegaMenuExample);
    const nav = view.getByRole('navigation', { name: navigationName });
    const trigger = nav.getByRole('button', { name: '窓口案内' });
    const list = nav.element().querySelector('[data-slot="navigation-menu-list"]');
    if (!list) throw new Error('Expected navigation menu list');
    await expect.element(trigger).toHaveStyle({ minHeight: '64px' });
    await trigger.click();
    const viewport = nav.element().querySelector('[data-slot="navigation-menu-viewport"]');
    if (!viewport) throw new Error('Expected navigation menu viewport');
    expect(getComputedStyle(viewport).borderTopWidth).toBe('1px');
    expect(getComputedStyle(viewport).overflowY).toBe('auto');
    await expect
      .element(nav.getByRole('link', { name: '窓口案内の概要' }))
      .toHaveAttribute('href', '#visiting');
    await expect
      .poll(() => {
        const panelBox = viewport.getBoundingClientRect();
        const listBox = list.getBoundingClientRect();
        return (
          Math.abs(panelBox.x - listBox.x) <= 1 && Math.abs(panelBox.width - listBox.width) <= 1
        );
      })
      .toBe(true);
  } finally {
    await page.viewport(1280, 900);
  }
});
