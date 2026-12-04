import { useState, type MouseEvent } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { StepNavigation } from '@dads-ui/react/step-navigation';
import StepNavigationExample from '../../apps/docs/src/examples/react/step-navigation';

test('an error step has a visible text label and a link name distinct from the current step', async () => {
  const screen = await render(
    <StepNavigation
      currentId="review"
      steps={[
        { id: 'application', title: '申請内容', state: 'error', href: '/application' },
        { id: 'review', title: '確認' },
      ]}
    />,
  );
  const nav = screen.getByRole('navigation', { name: '手続きのステップ' });
  const error = nav.getByRole('link', { name: /エラー.*申請内容/ });
  await expect.element(error.getByText('エラー', { exact: true })).toBeVisible();
  expect(nav.element().querySelector('[aria-current="step"]')?.textContent).toContain('確認');
});

function StepNavigationHarness() {
  const [revision, setRevision] = useState(0);
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    const href = link?.getAttribute('href');
    if (!href?.startsWith('?')) return;
    event.preventDefault();
    history.replaceState(history.state, '', href);
    setRevision((n) => n + 1);
  }
  return (
    <div onClick={handleClick}>
      <StepNavigationExample key={revision} />
    </div>
  );
}

test('step navigation describes progress without making future steps actionable', async () => {
  const originalUrl = location.href;
  history.replaceState(history.state, '', '?component=step-navigation');
  try {
    const screen = await render(<StepNavigationHarness />);
    const steps = screen.getByRole('navigation', { name: '来庁の準備' });
    expect(steps.getByRole('listitem').elements()).toHaveLength(3);
    await expect.element(steps).toMatchTextContent('全3ステップ中、現在は2ステップ目');
    const current = steps.element().querySelector('[aria-current="step"]');
    expect(current?.textContent).toContain('窓口の確認');
    const badge = current?.querySelector('span:has(+ span):nth-child(2)');
    if (!badge) throw new Error('Expected a step number badge');
    expect(badge).toHaveStyle({ height: '44px' });
    expect(steps.getByRole('link').elements()).toHaveLength(1);
    await userEvent.tab();
    await expect.element(steps.getByRole('link', { name: /完了.*書類の準備/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const first = screen.getByRole('region', { name: '来庁の準備' });
    await expect.element(first).toBeVisible();
    expect(first.element().querySelector('[aria-current="step"]')?.textContent).toContain(
      '書類の準備',
    );
    expect(first.getByRole('link').elements()).toHaveLength(0);
    await screen.getByRole('link', { name: '次へ：窓口の確認' }).click();
    await expect.element(steps).toBeVisible();
    expect(steps.element().querySelector('[aria-current="step"]')?.textContent).toContain(
      '窓口の確認',
    );
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
