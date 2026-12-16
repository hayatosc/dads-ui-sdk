export interface FrameworkCode {
  code: string;
  html: string;
  previewPath: string;
}

export type Framework = 'react' | 'vue';
export type ExampleBundle = Partial<Record<Framework, FrameworkCode>>;

function isFrameworkCode(value: unknown): value is FrameworkCode {
  if (typeof value !== 'object' || value === null) return false;
  return (
    typeof Reflect.get(value, 'code') === 'string' &&
    typeof Reflect.get(value, 'html') === 'string' &&
    typeof Reflect.get(value, 'previewPath') === 'string'
  );
}

/** The bundle's usable code, or null when it has none, so the caller can report a failure. */
export function parseExampleBundle(value: unknown): ExampleBundle | null {
  if (typeof value !== 'object' || value === null) return null;
  const bundle: ExampleBundle = {};
  for (const framework of ['react', 'vue'] as const) {
    const code: unknown = Reflect.get(value, framework);
    if (isFrameworkCode(code)) bundle[framework] = code;
  }
  return bundle.react || bundle.vue ? bundle : null;
}

/** The code for the selected framework only; another framework's source would be mislabeled. */
export function exampleCode(bundle: ExampleBundle | null, framework: Framework) {
  return bundle?.[framework];
}
