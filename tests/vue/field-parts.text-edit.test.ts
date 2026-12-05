import { expect, test } from 'vitest';
import { defineComponent, h, nextTick, shallowRef, withDirectives } from 'vue';
import { render } from 'vitest-browser-vue';
import { useNativeTextEdit } from '../../packages/vue/src/field-parts/field-parts.text-edit';

const NativeTextEditField = defineComponent({
  props: { modelValue: String, defaultValue: String, trim: Boolean },
  emits: { update: (_value: string) => true },
  setup(props, { emit }) {
    const { vNativeTextEdit } = useNativeTextEdit({
      value: () => props.modelValue,
      trim: () => props.trim,
      update: (value) => emit('update', value),
    });
    return () =>
      withDirectives(
        h('input', { type: 'search', name: 'query', required: true, '^value': props.defaultValue }),
        [[vNativeTextEdit, props.modelValue]],
      );
  },
});

function nativeField(element: Element) {
  if (!(element instanceof HTMLInputElement) || !element.form) {
    throw new Error('Expected a native search field with a form');
  }
  return { input: element, form: element.form };
}

test.each(['fallback', ' '])(
  'useNativeTextEdit preserves a controlled empty query when the native default becomes %j',
  async (nextDefault) => {
    const defaultValue = shallowRef<string>();
    const view = await render(() =>
      h('form', [
        h(NativeTextEditField, {
          modelValue: '',
          trim: true,
          ...(defaultValue.value === undefined ? {} : { defaultValue: defaultValue.value }),
        }),
      ]),
    );
    const field = view.getByRole('searchbox');
    const { input, form } = nativeField(field.element());
    await field.click();
    expect(input.value).toBe('');
    defaultValue.value = nextDefault;
    await nextTick();

    expect({
      live: input.value,
      submitted: new FormData(form).get('query'),
      valid: form.checkValidity(),
    }).toEqual({
      live: '',
      submitted: '',
      valid: false,
    });
    expect(input.defaultValue).toBe(nextDefault);
    form.reset();
    expect(input.value).toBe(nextDefault);
  },
);

test.each(['target', 'ancestor', 'declined'] as const)(
  'useNativeTextEdit honors the %s response to script-dispatched input by nextTick',
  async (owner) => {
    const model = shallowRef('');
    const proposals: string[] = [];
    function accept(event: Event) {
      if (event.target instanceof HTMLInputElement) model.value = event.target.value.trim();
    }
    const view = await render(() =>
      h('form', { onInput: owner === 'ancestor' ? accept : undefined }, [
        h(NativeTextEditField, {
          modelValue: model.value,
          trim: true,
          onUpdate: (value: string) => proposals.push(value),
          onInput: owner === 'target' ? accept : undefined,
        }),
      ]),
    );
    const field = view.getByRole('searchbox');
    const { input, form } = nativeField(field.element());
    await field.click();
    input.value = ' guide ';
    input.setSelectionRange(3, 3);
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    if (owner === 'declined') input.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();

    const accepted = owner !== 'declined';
    expect(model.value).toBe(accepted ? 'guide' : '');
    expect(proposals).toEqual(['guide']);
    expect(input.value).toBe(accepted ? ' guide ' : '');
    expect(new FormData(form).get('query')).toBe(accepted ? ' guide ' : '');
    if (!accepted) return;

    expect([input.selectionStart, input.selectionEnd]).toEqual([3, 3]);
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(input.value).toBe('guide');
    expect(new FormData(form).get('query')).toBe('guide');
    expect(proposals).toEqual(['guide']);
  },
);

test.each([
  { ending: 'compositionend without trailing input', end: 'compositionend', trailing: undefined },
  { ending: 'the change fallback', end: 'change', trailing: undefined },
  {
    ending: 'compositionend with a matching trailing composition input',
    end: 'compositionend',
    trailing: { inputType: 'insertCompositionText', value: '山田', duplicate: true },
  },
  {
    ending: 'compositionend with a trailing composition input that changes the text',
    end: 'compositionend',
    trailing: { inputType: 'insertCompositionText', value: '山本', duplicate: false },
  },
  {
    ending: 'compositionend with an unrelated same-text replacement',
    end: 'compositionend',
    trailing: { inputType: 'insertReplacementText', value: '山田', duplicate: false },
  },
])(
  'useNativeTextEdit synchronously notifies input listeners after $ending',
  async ({ end, trailing }) => {
    const model = shallowRef('owner');
    const proposals: string[] = [];
    const targetEdits: ReturnType<typeof committedEdit>[] = [];
    const ancestorEdits: typeof targetEdits = [];
    function committedEdit(event: Event) {
      if (event instanceof InputEvent && event.isComposing) return;
      if (event.target instanceof HTMLInputElement) {
        return {
          inputType: event instanceof InputEvent ? event.inputType : null,
          value: event.target.value,
        };
      }
    }
    const view = await render(() =>
      h(
        'form',
        {
          onInput(event: Event) {
            const edit = committedEdit(event);
            if (edit) {
              ancestorEdits.push(edit);
              if (trailing && event instanceof InputEvent) model.value = edit.value;
            }
          },
        },
        [
          h(NativeTextEditField, {
            modelValue: model.value,
            onUpdate: (value: string) => proposals.push(value),
            onInput(event: Event) {
              const edit = committedEdit(event);
              if (edit) {
                targetEdits.push(edit);
                if (!trailing && event.constructor === Event) model.value = edit.value;
              }
            },
          }),
        ],
      ),
    );
    const field = view.getByRole('searchbox');
    const { input, form } = nativeField(field.element());
    await field.click();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = 'やま';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    await nextTick();
    expect(model.value).toBe('owner');
    expect(proposals).toEqual([]);
    expect(targetEdits).toEqual([]);
    expect(ancestorEdits).toEqual([]);

    input.value = '山田';
    input.dispatchEvent(new Event(end, { bubbles: true }));
    expect(proposals).toEqual(['山田']);
    const fallback = { inputType: null, value: '山田' };
    expect(targetEdits).toEqual([fallback]);
    expect(ancestorEdits).toEqual([]);
    // With a trailing input, only the later form listener accepts the proposal.
    expect(model.value).toBe(trailing ? 'owner' : '山田');

    if (end === 'change') {
      // A subsequent compositionend must not notify a second time.
      input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    }
    if (trailing) {
      const { inputType, value } = trailing;
      input.value = value;
      input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType }));
    }
    await nextTick();

    expect(proposals).toEqual(
      trailing && !trailing.duplicate ? ['山田', trailing.value] : ['山田'],
    );
    const terminalEdits = trailing
      ? [{ inputType: trailing.inputType, value: trailing.value }]
      : [];
    expect(targetEdits).toEqual([fallback, ...terminalEdits]);
    expect(ancestorEdits).toEqual(terminalEdits);
    const finalValue = trailing?.value ?? '山田';
    expect(model.value).toBe(finalValue);
    expect(input.value).toBe(finalValue);
    expect(new FormData(form).get('query')).toBe(finalValue);
  },
);

test.each([
  { change: 'its own normalized draft', committed: '山田 ', listenerValue: undefined },
  {
    change: 'a later listener write with the same normalized text',
    committed: '山田',
    listenerValue: ' 山田 ',
  },
])(
  'useNativeTextEdit distinguishes $change when deduplicating trailing composition input',
  async ({ committed, listenerValue }) => {
    const proposals: string[] = [];
    const view = await render(() =>
      h('form', [
        h(NativeTextEditField, {
          modelValue: 'owner',
          trim: true,
          onUpdate: (value: string) => proposals.push(value),
          onInput(event: Event) {
            if (
              listenerValue !== undefined &&
              event.constructor === Event &&
              event.currentTarget instanceof HTMLInputElement
            ) {
              event.currentTarget.value = listenerValue;
            }
          },
        }),
      ]),
    );
    const field = view.getByRole('searchbox');
    const { input, form } = nativeField(field.element());
    await field.click();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = committed;
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(input.value).toBe('山田');
    expect(proposals).toEqual(['山田']);

    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText' }),
    );
    expect(proposals).toEqual(listenerValue === undefined ? ['山田'] : ['山田', '山田']);
    await nextTick();
    expect(input.value).toBe('owner');
    expect(new FormData(form).get('query')).toBe('owner');
  },
);
