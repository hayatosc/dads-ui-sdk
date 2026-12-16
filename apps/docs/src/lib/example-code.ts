/** An example's source and its highlighted HTML, for one framework. */
export interface FrameworkCode {
  code: string;
  html: string;
  previewPath: string;
}

export interface ExampleBundle {
  react?: FrameworkCode;
  vue?: FrameworkCode;
}
