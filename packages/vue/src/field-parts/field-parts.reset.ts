type ResetField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function observeResetFromRoots(field: ResetField, onReset: (event: Event) => void) {
  // A detached host can later join the document; reset does not cross a shadow boundary.
  const roots = new Set([field.getRootNode(), field.ownerDocument]);
  for (const root of roots) root.addEventListener('reset', onReset, true);
  return () => {
    for (const root of roots) root.removeEventListener('reset', onReset, true);
  };
}

export function setSelectDefaultValue(field: HTMLSelectElement, value: string | number) {
  const options = Array.from(field.options);
  const initial = options.find((option) => option.value === String(value));
  if (!initial) return false;

  // Native reset reads the option's selected attribute, not the select's current value.
  for (const option of options) option.defaultSelected = option === initial;
  initial.selected = true;
  return true;
}

export function observeFormReset(field: ResetField, onReset: (event: Event) => void) {
  return observeResetFromRoots(field, (event) => {
    const form = field.form;
    if (
      event.isTrusted &&
      form &&
      event.target === form &&
      event.currentTarget === Node.prototype.getRootNode.call(form)
    ) {
      onReset(event);
    }
  });
}
