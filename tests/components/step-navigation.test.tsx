import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { StepNavigation } from '@dads-ui/react/step-navigation';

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
