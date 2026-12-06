import { expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { Heading } from '@dads-ui/vue/heading';

test('Heading renders one native heading, with a separate shoulder and a decorative icon', async () => {
  const view = await render(Heading, {
    props: { level: 'h2', chip: true },
    slots: { default: '市民講座のご案内', shoulder: '令和八年度', icon: '装飾' },
  });
  const title = view.getByRole('heading', { level: 2, name: '市民講座のご案内', exact: true });
  await expect.element(title).toHaveStyle({ fontSize: '36px' });
  const group = title.element().closest('hgroup');
  if (!group) throw new Error('Expected a heading group');
  expect(group.querySelectorAll('h1,h2,h3,h4,h5,h6')).toHaveLength(1);
  const shoulder = view.getByText('令和八年度');
  await expect.element(shoulder).toHaveStyle({ fontSize: '20px' });
  expect(shoulder.element().tagName).toBe('P');
  await expect.element(view.getByText('装飾')).toHaveAttribute('aria-hidden', 'true');
  expect(parseFloat(getComputedStyle(group, '::before').width)).toBeCloseTo(36 / 3, 1);
});

test('Heading forwards attrs and listeners to the title and merges caller classes on the group', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(Heading, {
    props: { level: 'h2', class: ['text-xl', { 'text-left': true }] },
    attrs: {
      id: 'course-title',
      'aria-label': '講座の概要',
      'data-course': 'spring',
      onClick: (event: MouseEvent) => targets.push(event.currentTarget),
    },
    slots: { default: '市民講座のご案内', shoulder: '令和八年度' },
  });
  const title = view.getByRole('heading', { level: 2, name: '講座の概要' });
  await expect.element(title).toHaveAttribute('id', 'course-title');
  await expect.element(title).toHaveAttribute('data-course', 'spring');
  const group = title.element().closest('hgroup');
  expect(group?.classList.contains('text-left')).toBe(true);
  expect(group?.getAttribute('id')).toBeNull();
  await expect.element(title).toHaveStyle({ fontSize: '20px' });
  await title.click();
  expect(targets).toEqual([title.element()]);
});

test('Heading changes size and rule without changing the requested rank', async () => {
  const view = await render(Heading, {
    props: { level: 'h3' },
    attrs: { id: 'application-steps' },
    slots: { default: '申請手順' },
  });
  const title = view.getByRole('heading', { level: 3, name: '申請手順' });
  await expect.element(title).toHaveAttribute('id', 'application-steps');
  await expect.element(title).toHaveStyle({ fontSize: '36px', borderBottomWidth: '0px' });
  expect(title.element().closest('hgroup')).toBeNull();
  await view.rerender({ size: 24, rule: 4 });
  await expect.element(title).toHaveStyle({
    fontSize: '24px',
    borderBottomWidth: '4px',
    paddingBottom: '16px',
  });
});
