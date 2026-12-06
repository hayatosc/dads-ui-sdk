import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { SwitchMode } from '@dads-ui/react/switch';

test.each([
  ['text-lg', '18px', '28px'],
  ['leading-8', '16px', '32px'],
])(
  'preserves chip and mode switch typography with a %s override',
  async (override, fontSize, lineHeight) => {
    const screen = await render(
      <>
        <ChipLabel className={override} data-testid="status-chip">
          Status
        </ChipLabel>
        <SwitchMode
          className={override}
          label="Schedule"
          options={[
            { label: 'Short', value: 'short' },
            { label: 'Long', value: 'long' },
          ]}
          value="short"
          onValueChange={() => {}}
        />
      </>,
    );
    const mode = screen.getByRole('switch', { name: 'Short' }).element().parentElement;
    for (const element of [mode, screen.getByTestId('status-chip').element()]) {
      if (!element) throw new Error('Expected a typography target');
      expect(element.classList.contains('text-dads-16/dads-100')).toBe(false);
      const style = getComputedStyle(element);
      expect([style.fontSize, style.lineHeight]).toEqual([fontSize, lineHeight]);
    }
  },
);

test('uses noninteractive text and a decorative icon for application status', async () => {
  const screen = await render(
    <>
      <ChipLabel variant="filled-1" color="green" icon={<svg />}>
        受付済み
      </ChipLabel>
      <ChipLabel>未提出</ChipLabel>
    </>,
  );
  const chip = screen.getByText('受付済み').element().closest('span[data-style][data-color]');
  expect(chip?.textContent).toBe('受付済み');
  expect(chip).toHaveStyle({ minHeight: '32px', backgroundColor: 'rgb(230, 245, 236)' });
  expect(chip?.querySelector('svg')).toHaveStyle({ width: '24px' });
  expect(screen.getByRole('img').elements()).toHaveLength(0);
  expect(screen.container.querySelectorAll('button, a, [tabindex]')).toHaveLength(0);
  expect(screen.getByText('未提出').element().closest('span[data-style][data-color]')).toHaveStyle({
    padding: '4px 8px',
  });
});
