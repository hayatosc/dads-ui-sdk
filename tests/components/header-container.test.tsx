import { afterEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import HeaderContainerExample from '../../apps/docs/src/examples/react/header-container';
import { HeaderContainer } from '@dads-ui/react/header-container';

const originalUrl = window.location.href;

afterEach(async () => {
  window.history.replaceState(window.history.state, '', originalUrl);
  await page.viewport(1280, 900);
});

test('full header places the brand and utility above the navigation', async () => {
  await page.viewport(1280, 900);
  const screen = await render(<HeaderContainerExample />);
  const header = screen.getByRole('banner');
  const utility = header.getByRole('link', { name: 'お問い合わせ' });
  const brand = header.getByRole('link', { name: 'くらしの手続案内' });
  const nav = header.getByRole('navigation', { name: '主な手続' });
  await expect.element(nav).toBeVisible();
  await expect.element(header.getByRole('button')).not.toBeInTheDocument();
  await expect.element(header).toHaveStyle({ borderBottom: '1px solid rgb(148, 148, 148)' });
  const brandBox = brand.element().getBoundingClientRect();
  const utilityBox = utility.element().getBoundingClientRect();
  const navBox = nav.element().getBoundingClientRect();
  expect(brandBox.x + brandBox.width).toBeLessThan(utilityBox.x);
  expect(utilityBox.y + utilityBox.height).toBeLessThanOrEqual(navBox.y);
  const readDestinations = () =>
    header
      .getByRole('link')
      .elements()
      .map((item) => [item.textContent, item.getAttribute('href')]);
  const destinations = readDestinations();
  await nav.getByRole('link', { name: '引っ越し' }).click();
  expect(window.location.hash).toBe('#city-moving');
  await page.viewport(375, 812);
  await header.getByRole('button', { name: 'メニュー' }).click();
  expect(readDestinations()).toEqual(destinations);
});

test('narrow disclosure includes the displaced utilities and navigation', async () => {
  await page.viewport(375, 812);
  const screen = await render(
    <>
      <HeaderContainerExample />
      <a href="#back">部品の一覧に戻る</a>
    </>,
  );
  const header = screen.getByRole('banner');
  const trigger = header.getByRole('button', { name: 'メニュー' });
  const nav = header.getByRole('navigation', { name: '主な手続' });
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(trigger).toHaveStyle({ minHeight: '44px' });
  await expect.element(nav).not.toBeInTheDocument();
  const triggerEl = trigger.element();
  if (!(triggerEl instanceof HTMLElement)) throw new Error('Expected HTML trigger element');
  triggerEl.focus();
  await userEvent.tab();
  await expect.element(screen.getByRole('link', { name: '部品の一覧に戻る' })).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard(' ');
  const close = header.getByRole('button', { name: '閉じる' });
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  await expect.element(nav).toBeVisible();
  await userEvent.tab();
  await expect.element(header.getByRole('link', { name: 'お問い合わせ' })).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
  await expect.element(nav).not.toBeInTheDocument();
  await trigger.click();
  await nav.getByRole('link', { name: '子育て' }).click();
  expect(window.location.hash).toBe('#city-family');
  await expect.element(screen.getByRole('heading', { name: '子育て' })).toHaveFocus();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('Escape dismisses a compact navigation drawer before its enclosing disclosure', async () => {
  await page.viewport(375, 812);
  const screen = await render(<HeaderContainerExample />);
  await screen.getByRole('combobox', { name: /ヘッダーの構成/ }).selectOptions('mobile');
  const trigger = screen.getByRole('button', { name: 'メニュー', exact: true });
  await trigger.click();
  const opener = screen.getByRole('button', { name: '主な手続' });
  await opener.click();
  expect(document.querySelectorAll('dialog:modal')).toHaveLength(1);
  await userEvent.keyboard('{Escape}');
  await expect.poll(() => document.querySelectorAll('dialog:modal').length).toBe(0);
  await expect.element(opener).toHaveFocus();
  await expect
    .element(screen.getByRole('button', { name: '閉じる' }))
    .toHaveAttribute('aria-expanded', 'true');
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
});

test('changing navigation layout unmounts the outgoing variant and clears modality', async () => {
  await page.viewport(375, 812);
  const screen = await render(<HeaderContainerExample />);
  await screen.getByRole('combobox', { name: /ヘッダーの構成/ }).selectOptions('mobile');
  const header = screen.getByRole('banner');
  const trigger = header.getByRole('button', { name: 'メニュー', exact: true });
  await trigger.click();
  const opener = header.getByRole('button', { name: '主な手続' });
  await opener.click();
  expect(document.querySelectorAll('dialog:modal')).toHaveLength(1);
  await page.viewport(1024, 812);
  await expect.poll(() => document.querySelectorAll('dialog:modal').length).toBe(0);
  expect(header.element().querySelectorAll('dialog')).toHaveLength(0);
  const desktopNavigation = header.getByRole('navigation', { name: '主な手続' });
  await desktopNavigation.getByRole('link', { name: '引っ越し' }).click();
  expect(window.location.hash).toBe('#city-moving');
  await page.viewport(375, 812);
  await expect.element(desktopNavigation).not.toBeInTheDocument();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect.element(opener).toHaveAttribute('aria-expanded', 'false');
});

test('only displaced header slots have a compact disclosure', async () => {
  await page.viewport(375, 812);
  const screen = await render(<HeaderContainerExample />);
  const variant = screen.getByRole('combobox', { name: /ヘッダーの構成/ });
  const header = screen.getByRole('banner');
  await variant.selectOptions('brand');
  await expect.element(header.getByRole('link', { name: 'くらしの手続案内' })).toBeVisible();
  await expect.element(header.getByRole('button')).not.toBeInTheDocument();
  expect(header.element().querySelectorAll('[data-open]')).toHaveLength(0);
  await variant.selectOptions('utilities');
  await header.getByRole('button', { name: 'メニュー' }).click();
  await expect.element(header.getByRole('link', { name: 'お問い合わせ' })).toBeVisible();
});

test('a false mobileNavigation keeps the desktop navigation in the narrow menu', async () => {
  await page.viewport(375, 667);
  const mobile = false as boolean;
  const screen = await render(
    <HeaderContainer
      brand={<a href="/">ホーム</a>}
      mobileNavigation={mobile && <nav aria-label="モバイル">別メニュー</nav>}
    >
      <nav aria-label="サイト">
        <a href="#guide">手続き</a>
      </nav>
    </HeaderContainer>,
  );
  await screen.getByRole('button', { name: 'メニュー' }).click();
  await expect.element(screen.getByRole('link', { name: '手続き' })).toBeVisible();
});
