import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import MobileMenu, { type MobileMenuItem } from '@dads-ui/vue/mobile-menu';
import MobileMenuExample from '../../apps/docs/src/examples/vue/mobile-menu.vue';

function fragmentDestination(element: Element) {
  const href = element.getAttribute('href');
  if (!href?.startsWith('#')) throw new Error('Expected a native fragment link');
  const destination = document.getElementById(href.slice(1));
  if (!destination) throw new Error(`No destination for ${href}`);
  return { href, destination };
}

test('MobileMenu drills down with the keyboard, returns with Back, and follows a destination', async () => {
  await page.viewport(260, 480);
  const url = window.location.href;
  const view = await render(MobileMenuExample);
  const trigger = view.getByRole('button', { name: '手続きメニュー' });
  const drawer = view.getByRole('dialog', { name: '手続きメニュー' });
  const branch = drawer.getByRole('button', { name: '窓口サービス' });
  const back = drawer.getByRole('button', { name: '戻る' });
  const access = drawer.getByRole('link', { name: '交通アクセス' });

  try {
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    const invoker = trigger.element();
    await userEvent.keyboard('{Enter}');
    const dialog = drawer.element();
    expect(dialog.matches('dialog:modal')).toBe(true);
    expect(dialog.id).toBe(invoker.getAttribute('aria-controls'));
    expect(dialog.getBoundingClientRect().toJSON()).toMatchObject({
      x: 0,
      y: 0,
      width: 260,
      height: 480,
    });
    await expect.element(drawer.getByRole('button', { name: '閉じる' })).toHaveFocus();
    await expect.element(drawer.getByRole('navigation')).toHaveAccessibleName('手続きメニュー');
    await userEvent.tab();
    await expect.element(branch).toHaveFocus();
    expect(getComputedStyle(branch.element()).minHeight).toBe('44px');
    await userEvent.keyboard('{Space}');
    await expect.element(back).toHaveFocus();
    await expect
      .element(drawer.getByRole('heading', { name: '窓口サービス', level: 3 }))
      .toBeVisible();
    await expect.element(access).not.toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    await expect.element(branch).toHaveFocus();
    await expect.element(access).toBeVisible();

    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    const link = drawer.getByRole('list', { name: '窓口サービス' }).getByRole('link', {
      name: '証明書の発行',
    });
    await expect.element(link).toHaveFocus();
    const { href, destination } = fragmentDestination(link.element());
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => window.location.hash).toBe(href);
    await expect.element(drawer).not.toBeInTheDocument();
    await expect.element(destination).toHaveFocus();
    expect(invoker.getAttribute('aria-expanded')).toBe('false');

    await trigger.click();
    await expect.element(branch).toBeVisible();
    await expect.element(back).not.toBeInTheDocument();
    await branch.click();
    await expect.element(link).toHaveAttribute('aria-current', 'page');
  } finally {
    history.replaceState(null, '', url);
  }
});

test('MobileMenu Back restores the second branch opener instead of the first', async () => {
  const view = await render(MobileMenu, {
    props: {
      items: [
        {
          id: 'services',
          label: '窓口サービス',
          links: [{ id: 'moving', label: '引越しの届出', href: '#moving' }],
        },
        {
          id: 'facilities',
          label: '施設案内',
          links: [{ id: 'access', label: '交通アクセス', href: '#access' }],
        },
      ],
    },
  });
  await view.getByRole('button', { name: 'メニュー' }).click();
  const drawer = view.getByRole('dialog', { name: 'メニュー' });
  const firstBranch = drawer.getByRole('button', { name: '窓口サービス' });
  const secondBranch = drawer.getByRole('button', { name: '施設案内' });
  await userEvent.tab();
  await expect.element(firstBranch).toHaveFocus();
  await userEvent.tab();
  await expect.element(secondBranch).toHaveFocus();
  const opener = secondBranch.element();
  await userEvent.keyboard('{Enter}');
  await expect.element(drawer.getByRole('list', { name: '施設案内' })).toBeVisible();
  await expect.element(drawer.getByRole('button', { name: '戻る' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(firstBranch).toBeVisible();
  await expect.element(opener).toHaveFocus();
});

test('MobileMenu expands inline without hiding siblings and Escape restores the invoker and resets the disclosure', async () => {
  await page.viewport(375, 640);
  const view = await render(MobileMenuExample);
  const trigger = view.getByRole('button', { name: '案内メニュー' });
  await trigger.click();
  const drawer = view.getByRole('dialog', { name: '案内メニュー' });
  const branch = drawer.getByRole('button', { name: '窓口サービス' });
  const link = drawer.getByRole('link', { name: '証明書の発行' });
  expect(drawer.element().getBoundingClientRect().left).toBe(0);

  await userEvent.tab();
  await expect.element(branch).toHaveFocus();
  await expect.element(branch).toHaveAttribute('aria-expanded', 'false');
  await expect.element(link).not.toBeInTheDocument();
  await userEvent.keyboard('{Enter}');
  await expect.element(branch).toHaveAttribute('aria-expanded', 'true');
  await expect.element(drawer.getByRole('link', { name: '交通アクセス' })).toBeVisible();
  await expect.element(drawer.getByRole('button', { name: '戻る' })).not.toBeInTheDocument();
  const controlledList = document.getElementById(
    branch.element().getAttribute('aria-controls') ?? '',
  );
  expect(controlledList?.tagName).toBe('UL');
  expect(controlledList?.contains(link.element())).toBe(true);
  await userEvent.tab();
  expect(link.element().tagName).toBe('A');
  await expect.element(link).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard('{Space}');
  await expect.element(branch).toHaveFocus();
  await expect.element(link).not.toBeInTheDocument();
  await userEvent.keyboard('{Enter}');
  await userEvent.tab();
  await expect.element(link).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(drawer).not.toBeInTheDocument();
  await userEvent.keyboard('{Enter}');
  await expect.element(branch).toHaveAttribute('aria-expanded', 'false');
});

test('MobileMenu keeps native modified and middle-click behavior without closing the drawer', async () => {
  const url = window.location.href;
  const view = await render(MobileMenuExample);
  const trigger = view.getByRole('button', { name: '案内メニュー' });
  await trigger.click();
  const drawer = view.getByRole('dialog', { name: '案内メニュー' });
  await drawer.getByRole('button', { name: '窓口サービス' }).click();
  const link = drawer.getByRole('link', { name: '引越しの届出' });
  const anchor = link.element();
  const { href, destination } = fragmentDestination(anchor);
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
    await expect.element(drawer).toBeVisible();
    await expect.element(link).toBeVisible();

    await link.click();
    await expect.poll(() => window.location.hash).toBe(href);
    await expect.element(destination).toHaveFocus();
    await expect.element(drawer).not.toBeInTheDocument();
  } finally {
    document.removeEventListener('click', recordActivation);
    document.removeEventListener('auxclick', recordActivation);
    history.replaceState(null, '', url);
  }
});

test('MobileMenu retains focus on keyed data refresh and returns to the root if the active section disappears', async () => {
  const branchData = {
    id: 'services',
    label: '窓口サービス',
    links: [{ id: 'moving', label: '引越しの届出', href: '#moving' }],
  };
  const access = { id: 'access', label: '交通アクセス', href: '#access' };
  const items: readonly MobileMenuItem[] = [branchData, access];
  const view = await render(MobileMenu, {
    props: {
      items,
      class: ['container', { 'text-left': true }],
      backLabel: '一覧に戻る',
      closeLabel: '終了',
    },
    attrs: { id: 'procedures' },
  });
  const trigger = view.getByRole('button', { name: 'メニュー' });
  await expect
    .element(view.getByRole('button').element().parentElement)
    .toHaveClass('container', 'text-left');
  await expect
    .element(view.getByRole('button').element().parentElement)
    .toHaveAttribute('id', 'procedures');
  await trigger.click();
  const drawer = view.getByRole('dialog', { name: 'メニュー' });
  const branch = drawer.getByRole('button', { name: '窓口サービス' });
  const back = drawer.getByRole('button', { name: '一覧に戻る' });
  const link = drawer.getByRole('link', { name: '引越しの届出' });
  await branch.click();
  await expect.element(back).toHaveFocus();
  await userEvent.tab();
  await expect.element(link).toHaveFocus();
  const anchor = link.element();
  const updated = {
    ...branchData,
    links: branchData.links.map((item) => ({ ...item, current: true })),
  };

  await view.rerender({ items: [updated, { ...access }] });
  await expect.element(link).toHaveAttribute('aria-current', 'page');
  await expect.element(link).toHaveFocus();
  expect(link.element()).toBe(anchor);
  await view.rerender({ items: [access] });
  const navigation = drawer.getByRole('navigation', { name: 'メニュー' });
  await expect.element(navigation).toHaveFocus();
  await expect.element(drawer.getByRole('link', { name: '交通アクセス' })).toBeVisible();
  await view.rerender({ items });
  await expect.element(branch).toBeVisible();
  await expect.element(back).not.toBeInTheDocument();

  await drawer.getByRole('button', { name: '終了' }).click();
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test('MobileMenu keeps drawer Close focused and keyboard operable when data removes the active section', async () => {
  const access = { id: 'access', label: '交通アクセス', href: '#access' };
  const view = await render(MobileMenu, {
    props: {
      items: [
        {
          id: 'services',
          label: '窓口サービス',
          links: [{ id: 'moving', label: '引越しの届出', href: '#moving' }],
        },
        access,
      ],
    },
  });
  const trigger = view.getByRole('button', { name: 'メニュー' });
  await trigger.click();
  const drawer = view.getByRole('dialog', { name: 'メニュー' });
  const close = drawer.getByRole('button', { name: '閉じる' });
  await userEvent.tab();
  await expect.element(drawer.getByRole('button', { name: '窓口サービス' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  const back = drawer.getByRole('button', { name: '戻る' });
  await expect.element(back).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(close).toHaveFocus();

  await view.rerender({ items: [access] });
  await expect.element(back).not.toBeInTheDocument();
  await expect.element(drawer.getByRole('link', { name: '交通アクセス' })).toBeVisible();
  await expect.element(close).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});
