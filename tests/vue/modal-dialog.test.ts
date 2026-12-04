import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, onMounted, ref, useTemplateRef } from 'vue';
import ModalDialog, { NativeModal } from '@dads-ui/vue/modal-dialog';
import ModalDialogExample from '../../apps/docs/src/examples/vue/modal-dialog.vue';

test('ModalDialog opens a named native modal, contains focus, and restores the invoker on Escape', async () => {
  const view = await render(ModalDialogExample);
  const trigger = view.getByRole('button', { name: '下書きを消去', exact: true });
  const draft = view.getByRole('textbox', { name: '下書き' });
  const field = draft.element();
  if (!(field instanceof HTMLInputElement)) throw new Error('Expected a draft input');
  await draft.fill('更新したメモ');
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{Space}');

  const dialog = view.getByRole('dialog', { name: '下書きを消去しますか？' });
  const heading = dialog.getByRole('heading', { level: 2 });
  await expect.element(heading).toHaveFocus();
  expect(dialog.element()).toBeInstanceOf(HTMLDialogElement);
  expect(dialog.element().matches(':modal')).toBe(true);
  expect(dialog.element().id).toBe(trigger.element().getAttribute('aria-controls'));
  expect(dialog.element().getAttribute('aria-labelledby')).toBe(heading.element().id);
  expect(getComputedStyle(document.documentElement).overflow).toBe('clip');
  await expect.element(dialog.getByText('更新したメモ')).toBeVisible();
  await userEvent.tab();
  await expect.element(dialog.getByRole('button', { name: '閉じる' })).toHaveFocus();
  field.focus();
  await expect.element(dialog.getByRole('button', { name: '閉じる' })).toHaveFocus();

  await userEvent.keyboard('{Escape}');
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(draft).toHaveValue('更新したメモ');
});

test('ModalDialog example confirms deletion and still offers an explicit close without actions', async () => {
  const view = await render(ModalDialogExample);
  const trigger = view.getByRole('button', { name: '下書きを消去', exact: true });
  const draft = view.getByRole('textbox', { name: '下書き' });
  const dialog = view.getByRole('dialog');

  await trigger.click();
  await dialog.getByRole('button', { name: '消去する' }).click();
  await expect.element(draft).toHaveValue('');
  await expect.element(trigger).toHaveFocus();

  await trigger.click();
  await expect.element(dialog.getByText('（空のメモ）')).toBeVisible();
  await expect.element(dialog.getByRole('button', { name: '消去する' })).not.toBeInTheDocument();
  await dialog.getByRole('button', { name: '閉じる' }).click();
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test('ModalDialog renders the inner scroll structure and forwards dialog attrs and caller classes', async () => {
  const view = await render(
    defineComponent(
      () => () =>
        h(
          ModalDialog,
          {
            open: true,
            scroll: 'inner',
            closeLabel: '戻る',
            'aria-describedby': 'details',
            class: [{ 'text-left': true }],
          },
          {
            title: () => 'お知らせ',
            default: () => h('p', { id: 'details' }, 'お手続きをご確認ください。'),
            actions: () => h('button', { type: 'button' }, '確認する'),
          },
        ),
    ),
  );
  const dialog = view.getByRole('dialog', { name: 'お知らせ' });
  await expect.element(dialog).toHaveAccessibleDescription('お手続きをご確認ください。');
  await expect.element(dialog).toHaveClass('text-left');
  await expect.element(dialog.getByRole('heading')).toHaveFocus();
  await expect.element(dialog.getByRole('button', { name: '戻る' })).toBeVisible();
  const details = dialog.element().querySelector('#details');
  const scrollArea = details?.parentElement?.parentElement;
  expect(scrollArea).toHaveStyle({ overflowY: 'auto' });
  expect(scrollArea?.nextElementSibling).toContainElement(
    dialog.getByRole('button', { name: '確認する' }).element(),
  );
});

test('NativeModal focuses an explicit target mounted by the opening render', async () => {
  const view = await render(
    defineComponent(() => {
      const open = ref(false);
      const target = useTemplateRef<HTMLButtonElement>('target');
      return () => [
        h('button', { type: 'button', onClick: () => (open.value = true) }, '開く'),
        h(
          NativeModal,
          { open: open.value, initialFocus: target.value, 'aria-label': 'お知らせ' },
          () => [
            h('button', { type: 'button' }, '最初のボタン'),
            open.value && h('button', { type: 'button', ref: 'target' }, '確認する'),
          ],
        ),
      ];
    }),
  );
  const dialog = view.getByRole('dialog', { name: 'お知らせ' });
  await view.getByRole('button', { name: '開く' }).click();
  await expect.element(dialog.getByRole('button', { name: '確認する' })).toHaveFocus();
});

test('NativeModal focuses an explicit target inside a shadow root', async () => {
  const target = document.createElement('input');
  const view = await render(
    defineComponent(() => {
      const open = ref(false);
      const host = useTemplateRef<HTMLDivElement>('host');
      onMounted(() => host.value?.attachShadow({ mode: 'open' }).append(target));
      return () => [
        h('button', { type: 'button', onClick: () => (open.value = true) }, '開く'),
        h(NativeModal, { open: open.value, initialFocus: target, 'aria-label': 'お知らせ' }, () => [
          h('button', { type: 'button' }, '最初のボタン'),
          h('div', { ref: 'host' }),
        ]),
      ];
    }),
  );
  const root = target.getRootNode();
  if (!(root instanceof ShadowRoot)) throw new Error('Expected the target in a shadow root');
  await view.getByRole('button', { name: '開く' }).click();
  await expect.poll(() => root.activeElement).toBe(target);
});

test('NativeModal restores the nested invokers in order on successive Escapes', async () => {
  const view = await render(
    defineComponent(() => {
      const outerOpen = ref(false);
      const innerOpen = ref(false);
      return () => [
        h('button', { type: 'button', onClick: () => (outerOpen.value = true) }, '外側を開く'),
        h(
          NativeModal,
          {
            open: outerOpen.value,
            'onUpdate:open': (next: boolean) => (outerOpen.value = next),
            'aria-label': '外側のダイアログ',
          },
          () => [
            h('button', { type: 'button', onClick: () => (innerOpen.value = true) }, '内側を開く'),
            h(
              NativeModal,
              {
                open: innerOpen.value,
                'onUpdate:open': (next: boolean) => (innerOpen.value = next),
                'aria-label': '内側のダイアログ',
              },
              () => h('button', { type: 'button' }, '確認する'),
            ),
          ],
        ),
      ];
    }),
  );
  const outerTrigger = view.getByRole('button', { name: '外側を開く' });
  const outerDialog = view.getByRole('dialog', { name: '外側のダイアログ' });
  const innerTrigger = outerDialog.getByRole('button', { name: '内側を開く' });
  const innerDialog = view.getByRole('dialog', { name: '内側のダイアログ' });
  await outerTrigger.click();
  await innerTrigger.click();
  await expect.element(innerDialog.getByRole('button', { name: '確認する' })).toHaveFocus();

  await userEvent.keyboard('{Escape}');
  await expect.element(innerDialog).not.toBeInTheDocument();
  expect(outerDialog.element().matches(':modal')).toBe(true);
  await expect.element(innerTrigger).toHaveFocus();

  await userEvent.keyboard('{Escape}');
  await expect.element(outerDialog).not.toBeInTheDocument();
  await expect.element(outerTrigger).toHaveFocus();
});

test('NativeModal follows external state, syncs native form dismissal, and closes on unmount', async () => {
  const open = ref(false);
  const mounted = ref(true);
  const updates: boolean[] = [];
  const view = await render(
    defineComponent(() => {
      const target = useTemplateRef<HTMLButtonElement>('target');
      return () => [
        h('button', { type: 'button', onClick: () => (open.value = true) }, '開く'),
        mounted.value &&
          h(
            NativeModal,
            {
              open: open.value,
              'onUpdate:open': (next: boolean) => {
                updates.push(next);
                open.value = next;
              },
              initialFocus: target.value,
              'aria-labelledby': 'native-title',
            },
            () => [
              h('h2', { id: 'native-title' }, 'お知らせ'),
              h('button', { type: 'button' }, '最初のボタン'),
              h('form', { method: 'dialog' }, [h('button', { ref: 'target' }, '完了')]),
            ],
          ),
      ];
    }),
  );
  const trigger = view.getByRole('button', { name: '開く' });
  const dialog = view.getByRole('dialog', { name: 'お知らせ' });
  const complete = dialog.getByRole('button', { name: '完了' });
  await trigger.click();
  await expect.element(complete).toHaveFocus();
  const native = dialog.element();
  if (!(native instanceof HTMLDialogElement)) throw new Error('Expected a native dialog');

  await complete.click();
  await expect.poll(() => open.value).toBe(false);
  expect(native.open).toBe(false);
  expect(updates).toEqual([false]);
  await expect.element(trigger).toHaveFocus();

  open.value = true;
  await expect.element(complete).toHaveFocus();
  const closeDelivered = new Promise<void>((resolve) => {
    native.addEventListener('close', () => resolve(), { once: true });
  });
  open.value = false;
  await nextTick();
  expect(native.open).toBe(false);
  expect(document.activeElement).toBe(trigger.element());

  open.value = true;
  await closeDelivered;
  expect(native.matches(':modal')).toBe(true);
  expect(updates).toEqual([false]);
  await expect.element(complete).toHaveFocus();
  mounted.value = false;
  await expect.element(trigger).toHaveFocus();
  expect(native.isConnected).toBe(false);
  expect(native.open).toBe(false);
  expect(updates).toEqual([false]);
});
