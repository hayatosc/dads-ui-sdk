import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { ChipLabel } from '@dads-ui/react/chip-label';

test('uses noninteractive text and a decorative icon for application status', async () => {
  const screen = await render(
    <>
      <ChipLabel variant="filled-1" color="green" icon={<svg />}>
        受付済み
      </ChipLabel>
      <ChipLabel>未提出</ChipLabel>
    </>,
  );
  const chip = screen.getByText('受付済み').element().closest('.dads-chip-label');
  expect(chip?.textContent).toBe('受付済み');
  expect(chip).toHaveStyle({ minHeight: '32px', backgroundColor: 'rgb(230, 245, 236)' });
  expect(chip?.querySelector('svg')).toHaveStyle({ width: '24px' });
  expect(screen.getByRole('img').elements()).toHaveLength(0);
  expect(screen.container.querySelectorAll('button, a, [tabindex]')).toHaveLength(0);
  expect(screen.getByText('未提出').element().closest('.dads-chip-label')).toHaveStyle({
    padding: '4px 8px',
  });
});
