import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import { EmergencyBanner } from '@dads-ui/vue/emergency-banner';
import EmergencyBannerExample from '../../apps/docs/src/examples/vue/emergency-banner.vue';

test('EmergencyBanner example puts explicit urgency before the message and gives focus to the real destination', async () => {
  const view = await render(EmergencyBannerExample);
  const title = '【緊急】訓練による窓口閉鎖のお知らせ';
  const article = view.getByRole('article', { name: title, exact: true });
  const heading = article.getByRole('heading', { level: 2, name: title, exact: true });
  const message = article.getByText('防災訓練のため、本庁舎の窓口を一時閉鎖しています。');
  const action = article.getByRole('link', { name: '臨時窓口を確認する', exact: true });
  const destination = view.getByRole('region', { name: '臨時窓口のご案内' });

  await expect.element(heading).toBeVisible();
  await expect.element(article).toHaveAttribute('aria-labelledby', heading.element().id);
  await expect.element(article).not.toHaveAttribute('aria-live');
  expect(
    article.element().querySelector('[aria-live], [role="status"], [role="alert"]'),
  ).toBeNull();
  await expect.element(article.getByRole('button')).not.toBeInTheDocument();
  await expect
    .element(article)
    .toHaveStyle({ borderTopWidth: '6px', borderTopColor: 'rgb(251, 91, 1)' });
  const timestamp = article.getByText('2026年9月1日 9時00分', { exact: true });
  expect(timestamp.element().tagName).toBe('TIME');
  await expect.element(timestamp).toHaveAttribute('datetime', '2026-09-01T09:00:00+09:00');
  expect([...article.element().querySelectorAll('h2, time, p, a')]).toEqual([
    heading.element(),
    timestamp.element(),
    message.element(),
    action.element(),
  ]);
  await expect.element(action).toHaveAttribute('href', `#${destination.element().id}`);
  await expect.element(action).not.toHaveAttribute('target');
  await expect.element(action.getByRole('img')).not.toBeInTheDocument();

  const url = window.location.href;
  try {
    await message.click();
    expect(window.location.href).toBe(url);
    await userEvent.tab();
    await expect.element(action).toHaveFocus();
    await expect.element(action).toHaveStyle({ outlineStyle: 'solid', outlineWidth: '4px' });
    await userEvent.keyboard('{Enter}');
    await expect.element(destination).toHaveFocus();
    expect(window.location.hash).toBe('#temporary-counter');
  } finally {
    window.history.replaceState(null, '', url);
  }
});

test('EmergencyBanner keeps instance labels distinct, omits absent content and names a new-tab link', async () => {
  const view = await render({
    render: () =>
      h('div', [
        h(EmergencyBanner, {
          heading: '窓口の閉鎖',
          headingAs: 'h3',
          id: 'counter-closure',
          class: ['px-8', { 'md:p-8': true }],
        }),
        h(EmergencyBanner, {
          heading: '避難所の案内',
          action: { href: 'https://www.bousai.go.jp/', label: '防災情報を確認する', newTab: true },
        }),
      ]),
  });
  const minimal = view.getByRole('article', { name: '【緊急】窓口の閉鎖' });
  const withAction = view.getByRole('article', { name: '【緊急】避難所の案内' });
  const minimalHeading = minimal.getByRole('heading', { level: 3 });
  const otherHeading = withAction.getByRole('heading', { level: 2 });
  const action = withAction.getByRole('link', {
    name: '防災情報を確認する 新規タブで開きます',
    exact: true,
  });

  expect(minimalHeading.element().id).not.toBe(otherHeading.element().id);
  await expect.element(minimal).toHaveAttribute('aria-labelledby', minimalHeading.element().id);
  await expect.element(withAction).toHaveAttribute('aria-labelledby', otherHeading.element().id);
  await expect.element(minimal).toHaveAttribute('id', 'counter-closure');
  await expect.element(minimal).toHaveStyle({ paddingInline: '32px', borderTopWidth: '6px' });
  expect(minimal.element().children).toHaveLength(1);
  expect(minimal.element().querySelector('time')).toBeNull();
  await expect.element(minimal.getByRole('link')).not.toBeInTheDocument();
  await expect.element(action).toHaveAttribute('href', 'https://www.bousai.go.jp/');
  await expect.element(action).toHaveAttribute('target', '_blank');
  await expect.element(action).toHaveAttribute('rel', 'noopener');
  await expect.element(action.getByRole('img', { name: '新規タブで開きます' })).toBeVisible();
});
