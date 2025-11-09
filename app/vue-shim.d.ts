// this is needed because of a bug with bun and vue-tsc: https://github.com/oven-sh/bun/issues/4754
declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}
