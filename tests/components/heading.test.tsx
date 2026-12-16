import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Heading } from '@dads-ui/react/heading';

test('keeps the shoulder out of the heading name and separates visual scale from heading level', async () => {
  const screen = await render(
    <>
      <Heading level="h2" shoulder="令和八年度" chip>
        市民講座のご案内
      </Heading>
      <Heading level="h3" size={24} rule={2}>
        募集期間
      </Heading>
    </>,
  );
  const title = screen.getByRole('heading', { level: 2, name: '市民講座のご案内', exact: true });
  await expect.element(title).toHaveStyle({ fontSize: '36px' });
  const group = title.element().closest('hgroup');
  if (!group) throw new Error('Expected a heading group');
  expect(group.querySelectorAll('h1,h2,h3,h4,h5,h6')).toHaveLength(1);
  await expect.element(screen.getByText('令和八年度')).toHaveStyle({ fontSize: '20px' });
  expect(parseFloat(getComputedStyle(group, '::before').width)).toBeCloseTo(36 / 3, 1);
  await expect.element(screen.getByRole('heading', { level: 3, name: '募集期間' })).toHaveStyle({
    fontSize: '24px',
    borderBottomWidth: '2px',
    paddingBottom: '8px',
  });
});

test('changing the decoration preserves the requested heading rank', async () => {
  const screen = await render(<Heading level="h3">申請手順</Heading>);
  const heading = screen.getByRole('heading', { level: 3, name: '申請手順' });
  await expect.element(heading).toHaveStyle({ borderBottomWidth: '0px' });
  await screen.rerender(
    <Heading level="h3" rule={4}>
      申請手順
    </Heading>,
  );
  await expect.element(heading).toHaveStyle({ borderBottomWidth: '4px' });
});

test('a false shoulder or icon renders the plain heading', async () => {
  const draft = false as boolean;
  const screen = await render(
    <Heading level="h2" shoulder={draft && '第1章'} icon={draft && <svg />}>
      概要
    </Heading>,
  );
  const heading = screen.getByRole('heading', { name: '概要' });
  await expect.element(heading).toBeVisible();
  expect(screen.container.querySelector('hgroup')).toBeNull();
  expect(heading.element().querySelector('[aria-hidden]')).toBeNull();
});
