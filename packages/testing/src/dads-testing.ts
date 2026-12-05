// Framework-neutral checks shared by the installed DADS component tests.

let context: OffscreenCanvasRenderingContext2D | undefined;

/** Resolves any CSS color the browser understands to sRGB channels (0–255) and alpha (0–1). */
export function rgba(color: string): [number, number, number, number] {
  context ??= new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true }) ?? undefined;
  if (!context) throw new Error('A 2D canvas is required to resolve colors');
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = 0] = context.getImageData(0, 0, 1, 1).data;
  return [red, green, blue, alpha / 255];
}

function luminance(color: string) {
  const [red, green, blue] = rgba(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);
}

/** WCAG 2.x contrast ratio between two opaque colors. */
export function contrastRatio(foreground: string, background: string) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

/** The first opaque background behind an element; the canvas is white. */
export function effectiveBackground(element: Element) {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (rgba(color)[3] === 1) return color;
  }
  return 'rgb(255, 255, 255)';
}

/** Contrast between an element's text color and the background it is painted on. */
export function textContrast(element: Element) {
  return contrastRatio(getComputedStyle(element).color, effectiveBackground(element));
}

/** The tallest pointer target an element provides, counting a `::after` hit-area extension. */
export function pointerTargetHeight(element: Element) {
  const own = element.getBoundingClientRect().height;
  const after = getComputedStyle(element, '::after');
  const extension =
    after.content !== 'none' && after.position === 'absolute' ? Number.parseFloat(after.height) : 0;
  return Math.max(own, Number.isNaN(extension) ? 0 : extension);
}
