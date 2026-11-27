import { expect, test } from '@playwright/test';

test('names the navigation and links to matching headings at each level', async ({ page }) => {
  await page.goto('/?component=toc');
  const main = page.getByRole('main');
  const nav = main.getByRole('navigation', { name: 'このページの目次', exact: true });
  const heading = nav.getByRole('heading', { name: 'このページの目次', level: 2 });
  const headingId = await heading.getAttribute('id');
  if (!headingId) throw new Error('Expected the navigation heading to have an ID');
  await expect(nav).toHaveAttribute('aria-labelledby', headingId);
  await expect(heading).toHaveCSS('font-weight', '400');
  await expect(nav).toHaveCSS('border', '1px solid rgb(148, 148, 148)');
  const links = nav.getByRole('link');
  await expect(links).toHaveText(['申し込み方法', '必要書類', '問い合わせ先']);
  const nested = nav.locator('li > ul').getByRole('link', { name: '必要書類' });
  await expect(nested).toHaveCSS('text-decoration-line', 'underline');
  for (const [name, level] of [
    ['申し込み方法', 2],
    ['必要書類', 3],
    ['問い合わせ先', 2],
  ] as const) {
    const link = nav.getByRole('link', { name, exact: true });
    await link.focus();
    await expect(link).toHaveCSS('outline-width', '4px');
    await page.keyboard.press('Enter');
    const destination = main.getByRole('heading', { name, level, exact: true });
    await expect(destination).toBeFocused();
    const id = await destination.getAttribute('id');
    if (!id) throw new Error(`Missing destination ID for ${name}`);
    await expect(link).toHaveAttribute('href', `#${encodeURIComponent(id)}`);
    await expect(page.locator(`[id=${JSON.stringify(id)}]`)).toHaveCount(1);
  }
});
