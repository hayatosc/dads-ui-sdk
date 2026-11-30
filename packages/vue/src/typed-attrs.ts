import { onBeforeUpdate, shallowRef, toValue, type FunctionalComponent, type VNode } from 'vue';

/**
 * Declares the native attrs a component accepts. vue-tsc types fallthrough attrs from what
 * `$attrs` is bound to, so binding them here and spreading the slot's attrs onto the native
 * element keeps them out of the runtime props while giving callers exactly this type.
 * Call it in the owner's setup.
 */
export function typedAttrs<Attrs extends object>() {
  // The slot is the owner's markup, so patch it (and run its directive hooks) whenever the
  // owner updates, not only when Vue sees a reactive change inside it.
  const ownerUpdates = shallowRef(0);
  onBeforeUpdate(() => ownerUpdates.value++);
  const relay: FunctionalComponent<
    Attrs,
    Record<never, never[]>,
    { default: (attrs: Record<string, unknown>) => VNode[] }
  > = (_, { attrs, slots }) => {
    void toValue(ownerUpdates);
    const nodes = slots.default(attrs);
    // A lone node stays the root, so refs and $el reach the element rather than a fragment.
    return nodes.length === 1 ? nodes[0] : nodes;
  };
  relay.inheritAttrs = false;
  return relay;
}
