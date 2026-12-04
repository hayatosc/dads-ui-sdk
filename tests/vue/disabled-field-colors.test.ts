import { expect, test } from 'vitest';
import type { Locator } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import InputTextExample from '../../apps/docs/src/examples/vue/input-text.vue';
import SelectExample from '../../apps/docs/src/examples/vue/select.vue';
import TextareaExample from '../../apps/docs/src/examples/vue/textarea.vue';

async function expectDisabledColors(control: Locator) {
  await expect.element(control).toHaveStyle({
    borderTopColor: 'rgb(179, 179, 179)',
    backgroundColor: 'rgb(242, 242, 242)',
    color: 'rgb(148, 148, 148)',
  });
}

for (const [id, Component, role, label] of [
  ['input-text', InputTextExample, 'textbox', '代理人の連絡先'],
  ['textarea', TextareaExample, 'textbox', '追加の連絡事項'],
  ['select', SelectExample, 'combobox', '相談方法'],
] as const) {
  test(`Vue ${id} retains disabled colors on hover`, async () => {
    const view = await render(Component);
    const control = view.getByRole(role, { name: label, exact: false });
    await expect.element(control).toBeDisabled();
    await expectDisabledColors(control);
    await control.hover({ force: true });
    expect(control.element().matches(':hover')).toBe(true);
    await expectDisabledColors(control);
  });
}
