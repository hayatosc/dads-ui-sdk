import {
  getCurrentInstance,
  onBeforeUpdate,
  shallowRef,
  triggerRef,
  watch,
  type ObjectDirective,
} from 'vue';

interface NativeTextEdit {
  controller: AbortController;
  composing: boolean;
  wasControlled: boolean;
  defaultBeforePatch: string;
  valueBeforePatch: string;
  hydrationDraft: string | undefined;
  commit: (draft: string, event?: Event) => void;
}

interface CompositionFallback {
  source: Event;
  notification: Event;
  expectedValue?: string;
}

export function useNativeTextEdit({
  value,
  trim,
  update,
  beforeReconcile,
  needsCompositionFallback,
  trimUncontrolledOnChange = false,
  restoreUncontrolledValue = false,
  shouldSyncUncontrolledValueOnChange,
}: {
  value: () => string | undefined;
  trim: () => boolean | undefined;
  update: (value: string) => void;
  beforeReconcile?: () => void;
  needsCompositionFallback?: () => boolean;
  trimUncontrolledOnChange?: boolean;
  restoreUncontrolledValue?: boolean;
  shouldSyncUncontrolledValueOnChange?: () => boolean;
}) {
  const instance = getCurrentInstance();
  // Declared props normalize omission and explicit undefined to the same value.
  const hasModelProp = () => {
    const rawProps = instance?.vnode.props;
    return (
      !!rawProps &&
      (Object.hasOwn(rawProps, 'modelValue') || Object.hasOwn(rawProps, 'model-value'))
    );
  };
  const controlled = shallowRef(hasModelProp());
  onBeforeUpdate(() => (controlled.value = hasModelProp()));

  const edits = new WeakMap<HTMLInputElement, NativeTextEdit>();
  const dispatchCallbacks = shallowRef<(() => void)[]>([]);
  // Flush with model updates from later native listeners, even if our listener queued first.
  watch(
    dispatchCallbacks,
    (callbacks) => {
      for (const callback of callbacks.splice(0)) callback();
    },
    { flush: 'post' },
  );

  function afterDispatch(event: Event | undefined, callback: () => void) {
    dispatchCallbacks.value.push(() => {
      // Trusted dispatch may checkpoint microtasks between listeners.
      if (!event || event.eventPhase === Event.NONE) callback();
      else setTimeout(callback, 0);
    });
    triggerRef(dispatchCallbacks);
  }

  function writeValue(element: HTMLInputElement, text: string) {
    beforeReconcile?.();
    element.value = text;
  }

  function syncLiveValue(
    element: HTMLInputElement,
    owner: string | undefined,
    preserveFocusedTrim = true,
  ) {
    const current = owner ?? '';
    const root = element.getRootNode();
    if (
      element.value !== current &&
      !(
        preserveFocusedTrim &&
        owner !== undefined &&
        trim() &&
        (root instanceof Document || root instanceof ShadowRoot) &&
        root.activeElement === element &&
        element.value.trim() === current
      )
    ) {
      writeValue(element, current);
    }
  }

  function syncValue(
    element: HTMLInputElement,
    owner: string | undefined,
    preserveFocusedTrim?: boolean,
  ) {
    if (!controlled.value || edits.get(element)?.composing) return;
    syncLiveValue(element, owner, preserveFocusedTrim);
  }

  const vNativeTextEdit: ObjectDirective<HTMLInputElement, string | undefined> = {
    getSSRProps(binding) {
      return controlled.value && binding.value !== undefined ? { value: binding.value } : undefined;
    },
    created(element) {
      const { defaultValue, value: liveValue } = element;
      // Like Vue's v-model, compare hydrated text to the server default before props patch.
      const hydrationDraft =
        controlled.value &&
        element.parentNode &&
        element.type === 'text' &&
        liveValue !== defaultValue.replace(/[\r\n]/g, '')
          ? liveValue
          : undefined;
      const edit: NativeTextEdit = {
        controller: new AbortController(),
        composing: false,
        wasControlled: controlled.value,
        defaultBeforePatch: defaultValue,
        valueBeforePatch: liveValue,
        hydrationDraft,
        commit,
      };
      const options = { signal: edit.controller.signal };
      edits.set(element, edit);
      let pendingEdit: { expectedValue: string } | undefined;
      let compositionFallback: CompositionFallback | undefined;

      function commit(draft: string, event?: Event) {
        const pending = controlled.value ? { expectedValue: draft } : undefined;
        pendingEdit = pending;
        update(trim() ? draft.trim() : draft);
        if (!pending) return;

        const reconcile = () => {
          if (pendingEdit !== pending) return;
          pendingEdit = undefined;
          if (edits.get(element) === edit && element.value === pending.expectedValue) {
            syncValue(element, value());
          }
        };
        afterDispatch(event, reconcile);
      }

      function finishComposition(event: Event) {
        if (!edit.composing) return;
        edit.composing = false;
        if (needsCompositionFallback?.() === false) return;
        // Match Vue's v-model fallback; only genuine input events should bubble.
        const fallback: CompositionFallback = { source: event, notification: new Event('input') };
        compositionFallback = fallback;
        element.dispatchEvent(fallback.notification);
        if (compositionFallback !== fallback) return;
        if (fallback.expectedValue === undefined) {
          compositionFallback = undefined;
          return;
        }
        afterDispatch(event, () => {
          if (compositionFallback === fallback) compositionFallback = undefined;
        });
      }

      element.addEventListener(
        'input',
        (event: Event) => {
          if (edit.composing || ('isComposing' in event && event.isComposing)) return;
          const draft = element.value;
          if (compositionFallback) {
            if (event === compositionFallback.notification) {
              // Capture listeners may have stopped the fallback or changed the draft.
              compositionFallback.expectedValue = draft;
              commit(draft, compositionFallback.source);
              return;
            }
            const { expectedValue } = compositionFallback;
            compositionFallback = undefined;
            const inputType = 'inputType' in event ? event.inputType : undefined;
            // Deduplicate the model proposal, not the browser's input notification.
            if (
              draft === expectedValue &&
              (inputType === 'insertFromComposition' || inputType === 'insertCompositionText')
            )
              return;
          }
          commit(draft, event);
        },
        options,
      );
      element.addEventListener(
        'compositionstart',
        () => {
          edit.composing = true;
          pendingEdit = undefined;
          compositionFallback = undefined;
        },
        options,
      );
      element.addEventListener('compositionend', finishComposition, options);
      element.addEventListener(
        'change',
        (event) => {
          if (trim() && (controlled.value || trimUncontrolledOnChange)) {
            const current = element.value;
            const trimmed = current.trim();
            // Check ownership before trimming: a later write can normalize to the old draft.
            if (pendingEdit?.expectedValue === current) pendingEdit.expectedValue = trimmed;
            else pendingEdit = undefined;
            if (compositionFallback?.expectedValue === current)
              compositionFallback.expectedValue = trimmed;
            else compositionFallback = undefined;
            if (current !== trimmed) writeValue(element, trimmed);
          }
          finishComposition(event);
        },
        options,
      );
    },
    mounted(element, binding) {
      const edit = edits.get(element);
      if (edit?.hydrationDraft !== undefined) {
        const draft = edit.hydrationDraft;
        edit.hydrationDraft = undefined;
        if (element.value !== draft) writeValue(element, draft);
        edit.commit(draft);
      } else {
        syncValue(element, binding.value);
      }
    },
    beforeUpdate(element, binding) {
      const edit = edits.get(element);
      if (!edit) return;
      syncValue(element, binding.value);
      edit.defaultBeforePatch = element.defaultValue;
      edit.valueBeforePatch = element.value;
    },
    updated(element, binding) {
      const edit = edits.get(element);
      if (!edit) return;
      const released = edit.wasControlled && !controlled.value && restoreUncontrolledValue;
      edit.wasControlled = controlled.value;
      const uncontrolledValueChanged =
        !controlled.value &&
        binding.value !== binding.oldValue &&
        shouldSyncUncontrolledValueOnChange?.();
      if (!edit.composing && (released || uncontrolledValueChanged)) {
        // The value attribute updates the reset baseline, but a dirty input no longer reflects it.
        syncLiveValue(element, value() ?? '');
      } else if (
        element.defaultValue !== edit.defaultBeforePatch &&
        element.value !== edit.valueBeforePatch
      ) {
        // A pristine control can reflect the patched value attribute. It is not a trim draft.
        syncValue(element, binding.value, false);
      }
    },
    beforeUnmount(element) {
      edits.get(element)?.controller.abort();
      edits.delete(element);
    },
  };
  return { controlled, vNativeTextEdit };
}
