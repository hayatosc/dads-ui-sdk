/** The public API of a registry item, read from its sources at build time. */
export interface ComponentApi {
  name: string;
  /** Default values of props, as written in the source. */
  defaults: { name: string; value: string }[];
  /** Vue only: emitted events, slots and v-model, as TypeScript text. */
  extras: string[];
}

export interface FrameworkApi {
  /** Every name the item exports, in source order. */
  exports: { name: string; type: boolean }[];
  components: ComponentApi[];
  /** The prop types and the types they reference, as TypeScript source. */
  declarations: string;
  /** Repository paths of the files that define the components. */
  sources: string[];
}

export type FrameworkApiReference = FrameworkApi & { typesHtml: string };
