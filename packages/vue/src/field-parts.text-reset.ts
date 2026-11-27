import { nextTick, onBeforeUpdate, watch } from 'vue';
import type { Ref } from 'vue';
import { observeFormReset } from './field-parts.reset';

// Reset clears the dirty value flag. Cloning preserves it, so probing never edits the field.
function hasDirtyValue(element: HTMLInputElement) {
  const probe = element.cloneNode();
  if (!(probe instanceof HTMLInputElement)) return true;
  probe.defaultValue = element.value === '' ? 'x' : '';
  return probe.value !== probe.defaultValue;
}

interface TextModel {
  bound?: () => boolean;
  controlled?: () => boolean;
  read: () => string | undefined;
  write: (value: string) => void;
  normalize?: (value: string) => string;
}

export function useTextFieldReset(input: Readonly<Ref<HTMLInputElement | null>>, model: TextModel) {
  const normalize = model.normalize ?? ((value: string) => value);
  let modelRevision = 0;
  watch(
    model.read,
    () => {
      modelRevision++;
    },
    { flush: 'sync' },
  );
  let valueRevision = 0;
  let pendingEdit: { value: string } | undefined;
  let capturePendingReset: (() => void) | undefined;
  const captureReset = () => capturePendingReset?.();
  onBeforeUpdate(captureReset);

  watch(
    [input, model.bound ?? (() => true)],
    ([element, bound], _previous, onCleanup) => {
      if (!element || !bound) return;
      const noteEdit = () => {
        valueRevision++;
      };

      const stop = observeFormReset(element, (event) => {
        capturePendingReset?.();
        let revision = valueRevision;
        const wasDirty = hasDirtyValue(element);
        const resetModelRevision = modelRevision;
        const precedingEdit = pendingEdit;
        const stillCurrent = () => input.value === element && valueRevision === revision;
        let resetValue: string | undefined;
        const captureReset = () => {
          if (capturePendingReset !== captureReset || event.eventPhase !== Event.NONE) return;
          capturePendingReset = undefined;
          if (!stillCurrent() || hasDirtyValue(element)) return;
          // A late preventDefault cannot undo the browser clearing the dirty flag.
          if (!event.defaultPrevented || wasDirty) {
            resetValue = element.value;
            revision = ++valueRevision;
          }
        };
        capturePendingReset = captureReset;

        // Capture before Vue patches the input. With a trusted click, the microtask can
        // run during dispatch; the task can then read after the browser's default action.
        queueMicrotask(captureReset);
        setTimeout(async () => {
          captureReset();
          if (resetValue === undefined || !stillCurrent()) return;
          const currentModel = model.read();
          const valueAfterReset = normalize(resetValue);
          // An input emitted before reset may only now have reached the child's prop.
          // A different owner write takes precedence over the reset.
          if (
            valueAfterReset !== currentModel &&
            (modelRevision === resetModelRevision ||
              (modelRevision === resetModelRevision + 1 &&
                precedingEdit &&
                currentModel === precedingEdit.value))
          ) {
            model.write(valueAfterReset);
            await nextTick();
          }
          // A pristine field still carries the reset value or reflects a newer default.
          // Any intervening live write dirties it, even if the text is unchanged.
          const value = model.read() ?? '';
          if (
            (model.controlled?.() ?? true) &&
            stillCurrent() &&
            element.value !== value &&
            !hasDirtyValue(element)
          ) {
            element.value = value;
          }
        }, 0);
      });

      element.addEventListener('input', noteEdit, true);
      element.addEventListener('compositionstart', noteEdit, true);
      onCleanup(() => {
        noteEdit();
        pendingEdit = undefined;
        capturePendingReset = undefined;
        stop();
        element.removeEventListener('input', noteEdit, true);
        element.removeEventListener('compositionstart', noteEdit, true);
      });
    },
    { flush: 'post' },
  );

  function updateModel(value: string) {
    valueRevision++;
    const edit = { value: normalize(value) };
    pendingEdit = edit;
    model.write(edit.value);
    void nextTick(() => {
      if (pendingEdit === edit) pendingEdit = undefined;
    });
  }
  return { captureReset, updateModel };
}
