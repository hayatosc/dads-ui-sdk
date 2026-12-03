import { expect, test, type Locator } from '@playwright/test';

async function expectDisabledColors(control: Locator) {
  await expect(control).toHaveCSS('border-top-color', 'rgb(179, 179, 179)');
  await expect(control).toHaveCSS('background-color', 'rgb(242, 242, 242)');
  await expect(control).toHaveCSS('color', 'rgb(148, 148, 148)');
}

for (const root of ['/', '/vue/']) {
  for (const [id, role, label] of [
    ['input-text', 'textbox', '代理人の連絡先'],
    ['textarea', 'textbox', '追加の連絡事項'],
    ['select', 'combobox', '相談方法'],
  ] as const) {
    test(`${root} ${id} retains disabled colors on hover`, async ({ page }) => {
      await page.goto(`${root}?component=${id}`);
      const control = page.getByRole(role, { name: label });
      await expect(control).toBeDisabled();
      await expectDisabledColors(control);
      await control.hover();
      expect(await control.evaluate((element) => element.matches(':hover'))).toBe(true);
      await expectDisabledColors(control);
    });
  }
}
