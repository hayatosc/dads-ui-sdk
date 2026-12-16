import {
  getCurrentInstance,
  inject,
  nextTick,
  onBeforeUpdate,
  shallowRef,
  ssrContextKey,
  watch,
  type Ref,
} from 'vue';
import { observeFormReset } from './field-parts.reset';

type TextControl = HTMLInputElement | HTMLTextAreaElement;

/**
 * v-model for a native text control that also works without one: the field stays native
 * until `modelValue` is passed, and a form reset is reported back to the owner.
 */
export function useTextModel(
  control: Readonly<Ref<TextControl | null>>,
  model: {
    value: () => string | undefined;
    trim: () => boolean | undefined;
    update: (value: string) => void;
  },
) {
  const instance = getCurrentInstance();
  // Declared props cannot tell an omitted modelValue from an explicit undefined one.
  const isControlled = () => {
    const raw = instance?.vnode.props;
    return !!raw && ('modelValue' in raw || 'model-value' in raw);
  };
  const controlled = shallowRef(isControlled());
  onBeforeUpdate(() => (controlled.value = isControlled()));
  const server = inject(ssrContextKey, null) !== null;

  // The committed text, for counters; it does not follow an IME composition in progress.
  const text = shallowRef(model.value() ?? '');
  let composing = false;

  function propose(node: TextControl) {
    text.value = node.value;
    model.update(model.trim() ? node.value.trim() : node.value);
    // An owner that declines the value leaves the prop unchanged; show its value again.
    if (controlled.value) void nextTick(sync);
  }

  let bound: TextControl | undefined;
  function sync() {
    const node = control.value;
    if (!node || composing) return;
    const value = model.value() ?? '';
    if (node !== bound) {
      bound = node;
      // Server HTML carries the model as the default; a different value is text the user typed
      // before hydration, so offer it to the owner instead of overwriting it.
      if (controlled.value && node.defaultValue === value && node.value !== value) {
        propose(node);
        return;
      }
    }
    // The field's own root: a shadow root, or a document that can belong to another frame.
    const root = node.getRootNode();
    const focused = 'activeElement' in root && root.activeElement === node;
    // Like v-model.trim, leave the untrimmed draft alone while the user is still typing.
    if (
      controlled.value &&
      node.value !== value &&
      !(model.trim() && focused && node.value.trim() === value)
    ) {
      node.value = value;
    }
    text.value = node.value;
  }
  watch([control, model.value, controlled], sync, { flush: 'post' });

  watch(
    control,
    (node, _, onCleanup) => {
      if (!node) return;
      const stop = observeFormReset(node, (event) => {
        // The browser restores the defaults after the reset event, unless it is canceled.
        setTimeout(() => {
          if (event.defaultPrevented || control.value !== node) return;
          if (!controlled.value || node.value !== (model.value() ?? '')) propose(node);
          else text.value = node.value;
        });
      });
      onCleanup(stop);
    },
    { flush: 'post' },
  );

  // Compare with the bound control: hydrated frame nodes fail this window's instanceof checks.
  const target = (event: Event) =>
    control.value && event.target === control.value ? control.value : undefined;
  // Like Vue's v-model, end a composition with an input event that listeners also see.
  const finishComposition = (event: Event) => {
    if (!composing) return;
    composing = false;
    const bound = controlled.value || !!instance?.vnode.props?.['onUpdate:modelValue'];
    if (bound) target(event)?.dispatchEvent(new Event('input'));
  };
  const listeners = {
    onInput(event: Event) {
      const node = target(event);
      if (node && !composing && !(event instanceof InputEvent && event.isComposing)) propose(node);
    },
    onCompositionstart() {
      composing = true;
    },
    onCompositionend: finishComposition,
    onChange(event: Event) {
      const node = target(event);
      if (node && controlled.value && model.trim() && node.value !== node.value.trim()) {
        node.value = node.value.trim();
        text.value = node.value;
      }
      finishComposition(event);
    },
  };

  // Only server HTML carries the controlled text; on the client it is a live value, not a default.
  const serverValue = () =>
    server && controlled.value && model.value() !== undefined ? { value: model.value() } : {};

  return { controlled, text, listeners, serverValue };
}
