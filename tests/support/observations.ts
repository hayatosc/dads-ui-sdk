import { expect } from '@playwright/test';
import type { TestInfo } from '@playwright/test';

type Reading = string | number | boolean | null;

export function submittedText(form: HTMLFormElement, name: string) {
  const value = new FormData(form).get(name);
  if (value instanceof File) throw new Error(`Expected a text form entry for ${name}`);
  return value;
}

export async function recordObservations(
  info: TestInfo,
  observations: { action: string; expected: Reading; observed: Reading }[],
) {
  await info.attach('browser-observations', {
    contentType: 'application/json',
    body: JSON.stringify(observations),
  });
  for (const { action, expected, observed } of observations)
    expect(observed, action).toBe(expected);
}
