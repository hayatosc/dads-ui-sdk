import { computed, nextTick, shallowRef, type TemplateRef } from 'vue';

function isDetailsTreeRoot(node: Node): node is Document | DocumentFragment | Element {
  return (
    node.nodeType === Node.DOCUMENT_NODE ||
    node.nodeType === Node.DOCUMENT_FRAGMENT_NODE ||
    node.nodeType === Node.ELEMENT_NODE
  );
}

function hasOpenGroupMember(element: HTMLDetailsElement) {
  const name = element.getAttribute('name');
  if (!name) return false;

  const root = element.getRootNode();
  if (!isDetailsTreeRoot(root)) return false;
  const selector = 'details[name][open]';
  const matchesGroup = (member: Element) =>
    member.namespaceURI === element.namespaceURI && member.getAttribute('name') === name;
  return (
    ('matches' in root && root.matches(selector) && matchesGroup(root)) ||
    Array.from(root.querySelectorAll(selector)).some(matchesGroup)
  );
}

export function useDetailsState(
  details: TemplateRef<HTMLDetailsElement>,
  getOpen: () => boolean | undefined,
  updateOpen: (open: boolean) => void,
  defaultOpen = false,
) {
  const uncontrolledOpen = shallowRef(defaultOpen);
  const open = computed(() => getOpen() ?? uncontrolledOpen.value);

  async function syncOpen() {
    const element = details.value;
    if (!element || element.open === open.value) return;
    const current = element.open;
    if (getOpen() === undefined) uncontrolledOpen.value = current;
    updateOpen(current);

    // If the parent declines the change, Vue has no prop update to patch the native state.
    await nextTick();
    const controlledOpen = getOpen();
    if (
      details.value !== element ||
      controlledOpen === undefined ||
      element.open === controlledOpen
    )
      return;
    // Conflicting open props must not trigger repeated closes in a native name group.
    if (controlledOpen && hasOpenGroupMember(element)) return;
    element.open = controlledOpen;
  }

  return { open, syncOpen };
}
