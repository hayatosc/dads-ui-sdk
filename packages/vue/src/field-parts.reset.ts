type ResetField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function observeResetFromRoots(field: ResetField, onReset: (event: Event) => void) {
  // A detached host can later join the document; reset does not cross a shadow boundary.
  const roots = new Set([field.getRootNode(), field.ownerDocument]);
  for (const root of roots) root.addEventListener('reset', onReset, true);
  return () => {
    for (const root of roots) root.removeEventListener('reset', onReset, true);
  };
}

export function observeFormReset(field: ResetField, onReset: (event: Event) => void) {
  return observeResetFromRoots(field, (event) => {
    const form = field.form;
    if (
      event.isTrusted &&
      form &&
      event.target === form &&
      event.currentTarget === form.getRootNode()
    ) {
      onReset(event);
    }
  });
}
