import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import ChipTagExample from '../../apps/docs/src/examples/react/chip-tag';
import ChipTagFixture from '../fixtures/browser/chip-tag.fixture';

test('selected condition can be removed by keyboard and selected again', async () => {
  const screen = await render(<ChipTagExample />);
  const tag = screen.getByRole('button', { name: 'オンライン対応を解除' });
  await expect.element(tag).toHaveClass('rounded-full');
  await expect.element(tag).toHaveStyle({ minHeight: '32px' });
  expect(
    Number.parseFloat(getComputedStyle(tag.element()).borderTopLeftRadius),
  ).toBeGreaterThanOrEqual(16);
  tag.element().focus();
  await userEvent.keyboard('{Space}');
  const checkbox = screen.getByRole('checkbox', { name: 'オンライン対応' });
  await expect.element(checkbox).not.toBeChecked();
  await expect.element(checkbox).toHaveFocus();
  await expect.element(tag).not.toBeInTheDocument();
  await checkbox.click();
  await expect.element(tag).toBeVisible();
});

test('removing a condition preserves the other chip and its selected value', async () => {
  const screen = await render(<ChipTagFixture />);
  const onlineTag = screen.getByRole('button', { name: 'オンライン対応を解除' });
  const walkInTag = screen.getByRole('button', { name: '予約不要を解除' });
  const walkInChoice = screen.getByRole('checkbox', { name: '予約不要' });
  await expect.element(walkInTag).toBeVisible();
  await expect.element(walkInChoice).toBeChecked();
  onlineTag.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(onlineTag).not.toBeInTheDocument();
  await expect.element(screen.getByRole('checkbox', { name: 'オンライン対応' })).not.toBeChecked();
  await expect.element(walkInTag).toBeVisible();
  await expect.element(walkInChoice).toBeChecked();
});
