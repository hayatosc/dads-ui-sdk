import axe from 'axe-core';

/** axe violations inside a rendered example, with the same tags as the docs E2E check. */
export async function axeViolations(context: Element) {
  // Let resize observers and effects settle: some widgets only become focusable once measured.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await new Promise((resolve) => setTimeout(resolve, 100));
  const { violations } = await axe.run(context, {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    },
    // An example is a fragment of a docs page, which supplies the landmarks.
    rules: { region: { enabled: false } },
  });
  return violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target }) => target.join(' ')),
  }));
}

/**
 * Violations recorded in AUDIT-20261212.md and awaiting a decision, by example name.
 * Each must still occur, so that a fix also removes its entry here.
 */
export const knownViolations: Record<string, readonly string[]> = {
  // #51: horizontal steps without links scroll, but only Chromium and Firefox focus a scroller.
  'demos/step-navigation': ['scrollable-region-focusable'],
};

export function withoutKnown(name: string, violations: { id: string }[]) {
  const known = knownViolations[name] ?? [];
  for (const id of known) {
    if (!violations.some((violation) => violation.id === id)) {
      throw new Error(`${name} no longer reports ${id}: remove it from knownViolations`);
    }
  }
  return violations.filter((violation) => !known.includes(violation.id));
}
