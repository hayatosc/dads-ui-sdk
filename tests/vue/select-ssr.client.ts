import { createApp, createSSRApp } from 'vue';
import SelectSsrAuthorForm from './SelectSsrAuthorForm.vue';
import SelectSsrForm from './SelectSsrForm.vue';

export function hydrateSelectForm() {
  createSSRApp(SelectSsrForm).mount('#app');
}

export function hydrateSelectAuthorForm() {
  createSSRApp(SelectSsrAuthorForm).mount('#app');
}

export function mountSelectForm() {
  createApp(SelectSsrForm).mount('#app');
}
