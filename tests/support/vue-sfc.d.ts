// The React test project type-checks without Volar; the Vue project checks the components.
declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent;
  export default component;
}
