import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import UtilityLink from '@dads-ui/vue/utility-link';
import UtilityLinkExample from '../../app/vue/examples/utility-link.vue';

test('UtilityLink example distinguishes a local destination from a new-tab link', async () => {
  const view = await render(UtilityLinkExample);
  const contact = view.getByRole('link', { name: '問い合わせ窓口', exact: true });
  await expect.element(contact).toHaveAttribute('href', '#contact');
  await expect
    .element(contact.getByText('問い合わせ窓口'))
    .toHaveStyle({ textUnderlineOffset: '3px' });
  const external = view.getByRole('link', {
    name: 'デジタル庁のウェブサイト 新規タブで開きます',
    exact: true,
  });
  await expect.element(external).toHaveAttribute('href', 'https://www.digital.go.jp/');
  await expect.element(external).toHaveAttribute('target', '_blank');
  await expect.element(external).toHaveAttribute('rel', 'noopener');
  await expect.element(external.getByRole('img', { name: '新規タブで開きます' })).toBeVisible();
});

test('UtilityLink keeps focus visible across a separator and follows a local href with Enter', async () => {
  const view = await render(UtilityLinkExample);
  const nav = view.getByRole('navigation', { name: '関連情報' });
  const contact = nav.getByRole('link', { name: '問い合わせ窓口' });
  const external = nav.getByRole('link', { name: /デジタル庁/ });
  await expect.element(nav.getByText('|')).toBeVisible();
  for (const link of [contact, external]) {
    await userEvent.tab();
    await expect.element(link).toHaveFocus();
    await expect.element(link).toHaveStyle({
      outlineStyle: 'solid',
      outlineWidth: '4px',
      outlineOffset: '2px',
    });
  }
  await userEvent.tab({ shift: true });
  await expect.element(contact).toHaveFocus();
  const originalUrl = window.location.href;
  try {
    await userEvent.keyboard('{Enter}');
    await expect.element(view.getByRole('heading', { name: '問い合わせ窓口' })).toHaveFocus();
    expect(window.location.hash).toBe('#contact');
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});

test('UtilityLink keeps custom icons visible without letting them replace the link name or new-tab notice', async () => {
  const view = await render(UtilityLink, {
    props: { href: '/guide', target: '_BlAnK', newTabLabel: 'Opens in a new tab' },
    slots: { default: 'Guide', 'lead-icon': '★', 'tail-icon': '↗' },
  });
  const external = view.getByRole('link', { name: 'Guide Opens in a new tab', exact: true });
  await expect.element(external).toHaveAttribute('target', '_BlAnK');
  await expect.element(external.getByText('★')).toHaveAttribute('aria-hidden', 'true');
  await expect
    .element(external.getByRole('img', { name: 'Opens in a new tab' }))
    .toHaveTextContent('↗');
  await view.rerender({ target: '_self' });
  const local = view.getByRole('link', { name: 'Guide', exact: true });
  await expect.element(local.getByText('↗')).toBeVisible();
  await expect.element(local.getByText('↗')).toHaveAttribute('aria-hidden', 'true');
  await expect.element(local.getByRole('img')).not.toBeInTheDocument();
});

test('UtilityLink merges caller classes and forwards attrs and click listeners to the anchor', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(UtilityLink, {
    props: { href: '#guide', class: ['[&:any-link]:font-bold', { 'text-left': true }] },
    attrs: {
      id: 'guide-link',
      'data-link': 'guide',
      onClick: (event: MouseEvent) => {
        event.preventDefault();
        targets.push(event.currentTarget);
      },
    },
    slots: { default: 'Guide' },
  });
  const link = view.getByRole('link', { name: 'Guide' });
  await expect.element(link).toHaveAttribute('id', 'guide-link');
  await expect.element(link).toHaveAttribute('data-link', 'guide');
  await expect.element(link).toHaveClass('dads-utility-link', 'text-left');
  await expect.element(link).toHaveStyle({ fontWeight: '700' });
  await expect.element(link.getByRole('img')).not.toBeInTheDocument();
  await link.click();
  expect(targets).toEqual([link.element()]);
});
