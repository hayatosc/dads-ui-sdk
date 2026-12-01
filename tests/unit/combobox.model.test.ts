import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createComboboxBehavior, type ComboboxFieldProps } from '@dads-ui/core/combobox.model';

const city: ComboboxFieldProps = {
  mode: 'selection',
  label: '都市',
  options: ['Tokyo'],
  name: 'city',
  required: true,
};

function setup(value: string | null) {
  const commits: (string | null)[] = [];
  const queries: string[] = [];
  const effects: string[] = [];
  const bind = createComboboxBehavior();
  const bindings = {
    id: 'city',
    value,
    query: 'Tok',
    prepareFilter: () => effects.push('prepare'),
    restoreTriggerFocus: () => effects.push('restore'),
    setQuery: (next: string) => queries.push(next),
    commitValue: (next: string | null) => commits.push(next),
  };
  return { bind: (props: ComboboxFieldProps) => bind(props, bindings), queries, commits, effects };
}

await test('selection filters without committing a draft and clears the query when opened', () => {
  const { bind, commits, queries } = setup(null);
  let cancellations = 0;
  const cancel = () => cancellations++;
  const selection = bind(city).root;
  const suggestion = bind({ ...city, mode: 'suggestion' }).root;

  selection.onValueChange('Tok', { reason: 'input-change', cancel });
  selection.onValueChange('Tokyo', { reason: 'item-press', cancel });
  selection.onOpenChange(true, { reason: 'trigger-press' });
  suggestion.onValueChange('Other city', { reason: 'input-change', cancel });
  suggestion.onOpenChange(true, { reason: 'input-change' });

  assert.equal(cancellations, 1);
  assert.deepEqual(commits, ['Tokyo', 'Other city']);
  assert.deepEqual(queries, ['']);
});

await test('only completed selection dismissal by item or Escape requests focus restoration', () => {
  const { bind, effects } = setup(null);
  const selection = bind(city).root;
  selection.onOpenChange(true, { reason: 'trigger-press' });
  selection.onOpenChangeComplete(true);
  selection.onOpenChange(false, { reason: 'item-press' });
  assert.deepEqual(effects, ['prepare']);
  selection.onOpenChangeComplete(false);
  selection.onOpenChangeComplete(false);
  selection.onOpenChange(false, { reason: 'escape-key' });
  selection.onOpenChangeComplete(false);
  selection.onOpenChange(false, { reason: 'trigger-press' });
  selection.onOpenChangeComplete(false);
  const suggestion = bind({ ...city, mode: 'suggestion' }).root;
  suggestion.onOpenChange(false, { reason: 'escape-key' });
  suggestion.onOpenChangeComplete(false);
  assert.deepEqual(effects, ['prepare', 'restore', 'restore']);
});

await test('both adapters receive the same SDK bindings for each mode', () => {
  const { bind } = setup('Other city');
  const selection = bind({ ...city, description: '説明', error: 'エラー' });
  assert.equal(selection.selected, null);
  assert.equal(setup('Tokyo').bind(city).selected, 'Tokyo');
  assert.equal(selection.root.allowCustomValue, false);
  assert.equal(selection.root.name, 'city');
  assert.equal(selection.root.required, true);
  assert.equal(selection.root.query, 'Tok');
  assert.ok(!('name' in selection.input) && !('required' in selection.input));
  assert.equal(selection.input['aria-label'], '都市の候補を検索');
  assert.equal(selection.trigger['aria-labelledby'], `${selection.labelId} ${selection.valueId}`);
  for (const part of [selection.input, selection.trigger]) {
    assert.equal(part['aria-describedby'], `${selection.hintId} ${selection.errorId}`);
    assert.equal(part['aria-invalid'], true);
  }

  const suggestion = bind({ ...city, mode: 'suggestion' });
  assert.equal(suggestion.selected, 'Other city');
  assert.equal(suggestion.root.allowCustomValue, true);
  assert.ok(!('query' in suggestion.root));
  assert.ok(!('name' in suggestion.root) && !('required' in suggestion.root));
  assert.equal(suggestion.input.name, 'city');
  assert.equal(suggestion.input.required, true);
  assert.equal(suggestion.input['aria-label'], '都市');
  assert.equal(suggestion.input['aria-describedby'], undefined);
});
