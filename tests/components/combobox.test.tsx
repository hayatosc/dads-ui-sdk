import { afterEach, describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import ComboboxExample from '../../apps/docs/src/examples/react/combobox';
import ComboboxForm from '../fixtures/browser/combobox.fixture';

const originalUrl = window.location.href;

afterEach(() => {
  window.history.replaceState(window.history.state, '', originalUrl);
});

function setQuery(query: string) {
  const url = new URL(originalUrl);
  url.search = query;
  window.history.replaceState(window.history.state, '', url);
}

function nativeForm(container: Element) {
  const form = container.querySelector('form');
  if (!(form instanceof HTMLFormElement)) throw new Error('Expected a native form');
  return form;
}

function nativeOutput(container: Element) {
  const output = container.querySelector('output');
  if (!output) throw new Error('Expected output element');
  return output;
}

function focusElement(element: Element) {
  if (!(element instanceof HTMLElement)) throw new Error('Expected HTMLElement');
  element.focus();
}

test('searchable selection accepts only options and restores keyboard focus', async () => {
  const screen = await render(<ComboboxExample />);
  const trigger = screen.getByRole('button', { name: /^受付窓口 / });
  await expect.element(trigger).toHaveStyle({ minHeight: '48px', borderRadius: '8px' });
  await expect.element(trigger).toHaveAccessibleName('受付窓口 選択してください');
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  const search = screen.getByRole('combobox', { name: '受付窓口の候補を検索' });
  await expect.element(search).toHaveFocus();
  await search.fill('東京');
  const list = screen.getByRole('listbox', { name: '受付窓口の候補' });
  expect(list.getByRole('option').elements()).toHaveLength(1);
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.keyboard('{Enter}');
  await expect.element(trigger).toHaveAccessibleName('受付窓口 東京窓口');
  await expect.element(trigger).toHaveFocus();
  await trigger.click();
  await search.fill('横浜');
  await expect.element(screen.getByText('該当する候補はありません。')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await screen.getByRole('button', { name: '入力内容を確認' }).click();
  await expect.element(screen.getByText('東京窓口／未入力')).toBeVisible();
});

test('suggestion offers matching options and submits unlisted text', async () => {
  const screen = await render(<ComboboxExample />);
  const input = screen.getByRole('combobox', { name: '相談内容', exact: true });
  await input.fill('支援');
  expect(screen.getByRole('option').elements()).toHaveLength(2);
  await screen.getByRole('option', { name: '子育て支援' }).click();
  await expect.element(input).toHaveValue('子育て支援');
  await input.fill('登校について');
  await userEvent.keyboard('{Enter}');
  await screen.getByRole('button', { name: '入力内容を確認' }).click();
  await expect.element(screen.getByText('未選択／登校について')).toBeVisible();
});

describe('native form integration', () => {
  for (const control of ['controlled', 'uncontrolled']) {
    test(`${control} selection rejects an unlisted default and a removed choice`, async () => {
      setQuery(`?${control}&default=Unlisted`);
      const screen = await render(<ComboboxForm />);
      const form = nativeForm(screen.container);
      const trigger = screen.getByRole('button', { name: /^Choice / });
      const submit = screen.getByRole('button', { name: 'Submit' });
      const search = screen.getByRole('combobox');
      const output = nativeOutput(screen.container);
      const formEntries = () => [...new FormData(form)];
      await expect.element(trigger).toHaveAccessibleName('Choice 選択してください');
      await expect.poll(formEntries).toEqual([['choice', '']]);
      await submit.click();
      await expect.poll(() => output.textContent).toBe('Not submitted');
      await expect.element(trigger).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await search.fill('A');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{Enter}');
      await expect.element(trigger).toHaveAccessibleName('Choice A');
      await expect.poll(formEntries).toEqual([['choice', 'A']]);

      focusElement(trigger.element());
      await userEvent.keyboard('{Enter}');
      await search.fill('B');
      await userEvent.keyboard('{Backspace}');
      await expect.element(search).toHaveValue('');
      await userEvent.tab();
      await expect.element(search).not.toBeInTheDocument();
      await expect.element(trigger).toHaveAccessibleName('Choice A');
      await submit.click();
      await expect.poll(() => output.textContent).toBe('[["choice","A"]]');

      await screen.getByRole('button', { name: 'Remove A' }).click();
      await expect.element(trigger).toHaveAccessibleName('Choice 選択してください');
      await expect.poll(formEntries).toEqual([['choice', '']]);
      await submit.click();
      await expect.element(trigger).toHaveFocus();
      await expect.poll(() => output.textContent).toBe('[["choice","A"]]');
    });

    test(`${control} selection resets only to an available default`, async () => {
      setQuery(`?${control}&default=A`);
      const screen = await render(<ComboboxForm />);
      const form = nativeForm(screen.container);
      const trigger = screen.getByRole('button', { name: /^Choice / });
      const chooseB = async () => {
        await trigger.click();
        await screen.getByRole('option', { name: 'B', exact: true }).click();
        await expect.element(trigger).toHaveAccessibleName('Choice B');
      };
      const reset = screen.getByRole('button', { name: 'Reset' });
      await chooseB();
      await reset.click();
      await expect.element(trigger).toHaveAccessibleName('Choice A');
      await chooseB();
      await screen.getByRole('button', { name: 'Remove A' }).click();
      await reset.click();
      await expect.element(trigger).toHaveAccessibleName('Choice 選択してください');
      await expect
        .poll(() => [form.checkValidity(), new FormData(form).get('choice')])
        .toEqual([false, '']);
    });

    test(`${control} suggestion submits the focused draft and resets to its default`, async () => {
      setQuery(`?${control}&suggestion&default=Previous`);
      const screen = await render(<ComboboxForm />);
      const form = nativeForm(screen.container);
      const input = screen.getByRole('combobox', { name: 'Choice' });
      const output = nativeOutput(screen.container);
      await expect.element(input).toHaveValue('Previous');
      await input.fill('Free text');
      form.requestSubmit();
      await expect.poll(() => output.textContent).toBe('[["choice","Free text"]]');
      await expect.element(input).toHaveFocus();
      await input.fill('');
      form.requestSubmit();
      await expect.element(input).toHaveFocus();
      await expect.poll(() => output.textContent).toBe('[["choice","Free text"]]');
      form.reset();
      await expect.element(input).toHaveValue('Previous');
      await expect.poll(() => [...new FormData(form)]).toEqual([['choice', 'Previous']]);
    });
  }

  for (const mode of ['selection', 'suggestion']) {
    for (const disabledBy of ['prop', 'fieldset']) {
      test(`${mode} disabled by ${disabledBy} is omitted and does not block submission`, async () => {
        setQuery(`?${mode}&${disabledBy}`);
        const screen = await render(<ComboboxForm />);
        const visibleControl =
          mode === 'selection'
            ? screen.getByRole('button', { name: /^Choice / })
            : screen.getByRole('combobox');
        const toggle = screen.getByRole('button', { name: 'Toggle disabled' });
        const output = nativeOutput(screen.container);
        await toggle.click();
        await expect.element(visibleControl).toBeDisabled();
        await screen.getByRole('button', { name: 'Submit' }).click();
        await expect.poll(() => output.textContent).toBe('[]');
        await toggle.click();
        await expect.element(visibleControl).toBeEnabled();
        await screen.getByRole('button', { name: 'Submit' }).click();
        await expect.element(visibleControl).toHaveFocus();
        await expect.poll(() => output.textContent).toBe('[]');
      });
    }
  }
});
