import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  fieldAssociation,
  mergeFieldGroupAssociation,
} from '../../packages/core/src/field-parts.model';

await test('fieldAssociation derives IDs from present text and lists error, hint and caller descriptions in order', () => {
  assert.deepEqual(
    fieldAssociation('email', {
      supportText: 'Use your contact address.',
      errorText: 'Enter a valid address.',
      'aria-describedby': 'context detail',
      'aria-invalid': false,
    }),
    {
      supportId: 'email-support',
      errorId: 'email-error',
      aria: {
        'aria-describedby': 'email-error email-support context detail',
        'aria-invalid': true,
      },
    },
  );
});

await test('fieldAssociation preserves explicit invalid states and omits absent descriptions', () => {
  assert.deepEqual(fieldAssociation('email', { supportText: '', errorText: '' }), {
    supportId: undefined,
    errorId: undefined,
    aria: { 'aria-describedby': undefined, 'aria-invalid': undefined },
  });
  for (const invalid of [false, 'false', 'grammar', 'spelling'] as const) {
    assert.deepEqual(
      fieldAssociation('email', { 'aria-describedby': 'context', 'aria-invalid': invalid }).aria,
      { 'aria-describedby': 'context', 'aria-invalid': invalid },
    );
  }
});

await test('mergeFieldGroupAssociation orders own descriptions first and preserves explicit own invalid state', () => {
  const group = { 'aria-describedby': 'group-error group-hint', 'aria-invalid': true };
  assert.deepEqual(
    mergeFieldGroupAssociation(
      { 'aria-describedby': 'control-hint', 'aria-invalid': false },
      group,
    ),
    { 'aria-describedby': 'control-hint group-error group-hint', 'aria-invalid': false },
  );
  assert.deepEqual(mergeFieldGroupAssociation({}, group), group);
  assert.deepEqual(mergeFieldGroupAssociation({}, {}), {
    'aria-describedby': undefined,
    'aria-invalid': undefined,
  });
});
