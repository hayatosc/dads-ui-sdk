import { expect, expectTypeOf, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, shallowRef } from 'vue';
import Drawer, { DrawerClose } from '@dads-ui/vue/drawer';
import DrawerExample from '../../apps/docs/src/examples/vue/drawer.vue';

test('Drawer opens a named right-edge modal, blocks background interaction, and restores the trigger', async () => {
  await page.viewport(1024, 700);
  const view = await render(DrawerExample);
  const trigger = view.getByRole('button', { name: '施設案内' });
  const invoker = trigger.element();
  if (!(invoker instanceof HTMLButtonElement)) throw new Error('Expected a drawer trigger');
  const { x, y, width, height } = invoker.getBoundingClientRect();
  const hitsInvoker = () =>
    invoker.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  expect(hitsInvoker()).toBe(true);
  const drawer = view.getByRole('dialog', { name: '施設案内' });
  await expect.element(drawer).not.toBeInTheDocument();
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{Enter}');

  const element = drawer.element();
  const close = drawer.getByRole('button', { name: '閉じる' });
  expect(element).toBeInstanceOf(HTMLDialogElement);
  expect(element.matches(':modal')).toBe(true);
  expect(element.id).toBe(invoker.getAttribute('aria-controls'));
  expect(invoker.getAttribute('aria-expanded')).toBe('true');
  await expect
    .element(drawer)
    .toHaveAttribute(
      'aria-labelledby',
      drawer.getByRole('heading', { level: 2, name: '施設案内' }).element().id,
    );
  await expect.element(close).toHaveAttribute('aria-controls', element.id);
  expect(element.getBoundingClientRect().width).toBe(288);
  expect(element.getBoundingClientRect().right).toBe(document.documentElement.clientWidth);
  expect(getComputedStyle(document.documentElement).overflow).toBe('clip');
  await expect.element(close).toHaveFocus();
  expect(hitsInvoker()).toBe(false);
  invoker.focus();
  await expect.element(close).toHaveFocus();
  await userEvent.tab();
  await expect.element(drawer.getByRole('link', { name: '開館時間' })).toHaveFocus();

  await userEvent.keyboard('{Escape}');
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(trigger).toHaveFocus();

  await userEvent.keyboard('{Space}');
  await close.click();
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(trigger).toHaveFocus();
});

test('Drawer uses the title slot for its accessible name rather than external naming props', async () => {
  type DrawerPublicProps = InstanceType<typeof Drawer>['$props'];
  expectTypeOf<Extract<keyof DrawerPublicProps, 'aria-label' | 'aria-labelledby'>>().toBeNever();

  const view = await render(Drawer, {
    props: { open: true },
    attrs: { 'aria-label': '外部ラベル', 'aria-labelledby': 'external-drawer-label' },
    slots: { title: '案内', default: '<p id="external-drawer-label">別の見出し</p>' },
  });
  const drawer = view.getByRole('dialog');
  const heading = drawer.getByRole('heading', { level: 2, name: '案内' });
  await expect.element(drawer).toHaveAttribute('aria-labelledby', heading.element().id);
  await expect.element(drawer).toHaveAccessibleName('案内');
});

test('Drawer example keeps modified link activation open and closes on ordinary navigation', async () => {
  const url = window.location.href;
  const view = await render(DrawerExample);
  const trigger = view.getByRole('button', { name: '施設案内' });
  const drawer = view.getByRole('dialog', { name: '施設案内' });
  const invoker = trigger.element();
  await trigger.click();
  const dialog = drawer.element();
  const link = drawer.getByRole('link', { name: '開館時間' });
  const hash = link.element().getAttribute('href');
  if (!hash) throw new Error('Expected a fragment link');
  const destination = document.getElementById(hash.slice(1));
  if (!destination) throw new Error('Expected a fragment destination');

  try {
    await link.click({ modifiers: ['Control'] });
    expect(window.location.href).toBe(url);
    expect(dialog.matches(':modal')).toBe(true);
    expect(invoker.getAttribute('aria-expanded')).toBe('true');

    await link.click();
    await expect.poll(() => window.location.hash).toBe(hash);
    await expect.element(drawer).not.toBeInTheDocument();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.element(destination).toHaveFocus();
  } finally {
    window.history.replaceState(null, '', url);
  }
});

test('Drawer fits narrow viewports, keeps the body scrollable, and supports left and full placement', async () => {
  await page.viewport(375, 640);
  const view = await render(Drawer, {
    props: { open: true, placement: 'left', closeLabel: '戻る', class: ['text-left'] },
    attrs: { 'aria-describedby': 'drawer-description' },
    slots: {
      title: '<strong>手続き</strong>の案内',
      default: '<p id="drawer-description" style="height: 1000px">申請の詳細</p>',
    },
  });
  const drawer = view.getByRole('dialog', { name: '手続きの案内' });
  const element = drawer.element();
  const close = drawer.getByRole('button', { name: '戻る' });
  await expect.element(drawer).toHaveAccessibleDescription('申請の詳細');
  await expect.element(drawer).toHaveClass('text-left');
  await expect.element(drawer).toHaveAttribute('data-placement', 'left');
  expect(element.id).not.toBe('');
  await expect.element(close).toHaveAttribute('aria-controls', element.id);
  expect(element.getBoundingClientRect().toJSON()).toMatchObject({
    x: 0,
    y: 0,
    width: 288,
    height: 640,
  });
  const body = element.querySelector(':scope > div:last-child');
  if (!body) throw new Error('Expected a drawer body');
  expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  body.scrollTop = body.scrollHeight;
  expect(body.scrollTop).toBeGreaterThan(0);
  await expect.element(close).toBeInViewport();

  await view.rerender({ placement: 'full' });
  await expect.element(drawer).toHaveAttribute('data-placement', 'full');
  expect(element.getBoundingClientRect().toJSON()).toMatchObject({
    x: 0,
    y: 0,
    width: 375,
    height: 640,
  });

  await page.viewport(260, 480);
  await view.rerender({ placement: 'right' });
  await expect.element(drawer).toHaveAttribute('data-placement', 'right');
  expect(element.getBoundingClientRect().toJSON()).toMatchObject({
    x: 0,
    y: 0,
    width: 260,
    height: 480,
  });
});

test('DrawerClose can be reused as a secondary native dismissal action', async () => {
  const view = await render(
    defineComponent(() => {
      const open = shallowRef(false);
      const id = 'procedures-drawer';
      return () => [
        h('button', { type: 'button', onClick: () => (open.value = true) }, '案内を開く'),
        h(
          Drawer,
          { id, open: open.value, 'onUpdate:open': (next: boolean) => (open.value = next) },
          {
            title: () => '申請の案内',
            default: () =>
              h(DrawerClose, {
                controls: id,
                closeLabel: '確認を終える',
                onClose: () => (open.value = false),
              }),
          },
        ),
      ];
    }),
  );
  const trigger = view.getByRole('button', { name: '案内を開く' });
  const drawer = view.getByRole('dialog', { name: '申請の案内' });
  await trigger.click();
  const close = drawer.getByRole('button', { name: '確認を終える' });
  await expect.element(close).toHaveAttribute('type', 'button');
  await expect.element(close).toHaveAttribute('aria-controls', 'procedures-drawer');
  await close.click();
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test('Drawer leaves a nested modal in control of Escape and restores each invoker in order', async () => {
  const view = await render(DrawerExample);
  const trigger = view.getByRole('button', { name: '施設案内' });
  const drawer = view.getByRole('dialog', { name: '施設案内' });
  await trigger.click();
  const outer = drawer.element();
  const detailsTrigger = drawer.getByRole('button', { name: '利用案内を見る' });
  await detailsTrigger.click();
  const details = view.getByRole('dialog', { name: '利用案内', exact: true });
  await expect.element(details.getByRole('heading')).toHaveFocus();
  const inner = details.element();
  await details.getByRole('button', { name: '受付時間' }).click();
  await expect.element(details.getByText('受付は午後5時までです。')).toBeVisible();
  expect(inner.matches(':modal')).toBe(true);

  await userEvent.keyboard('{Escape}');
  expect(inner.matches(':modal')).toBe(false);
  expect(outer.matches(':modal')).toBe(true);
  await expect.element(detailsTrigger).toHaveFocus();

  await userEvent.keyboard('{Escape}');
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});
