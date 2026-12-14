declare module 'virtual:dads-example-meta' {
  export interface FrameworkMeta {
    previewPath: string;
  }

  export interface ExampleMeta {
    react?: FrameworkMeta;
    vue?: FrameworkMeta;
  }

  const exampleMeta: Record<string, ExampleMeta>;
  export default exampleMeta;
}

declare module '*.vue' {
  import type { Component } from 'vue';
  const component: Component;
  export default component;
}

declare module 'virtual:dads-api-reference' {
  import type { FrameworkApiReference } from './lib/api-types';

  const apiReference: Record<
    string,
    { react?: FrameworkApiReference; vue?: FrameworkApiReference }
  >;
  export default apiReference;
}

declare module 'virtual:dads-example-code' {
  import type { ExampleBundle } from './lib/example-code';

  const exampleCode: Record<string, ExampleBundle>;
  export default exampleCode;
}
