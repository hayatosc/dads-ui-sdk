import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const root = new URL('../', import.meta.url);
export const catalog = JSON.parse(await readFile(new URL('core/catalog.json', root), 'utf8'));
export const sources = JSON.parse(await readFile(new URL('core/sources.json', root), 'utf8'));

function reference(id, kind) {
  const entry = sources.examples[id];
  const { repo, revision } = sources.upstreams[kind];
  function link(path, name = '') {
    if (!path) return '—';
    const label = path.endsWith('stories.tsx') ? 'story' : kind === 'react' ? 'JSX' : 'HTML';
    return `[${name}${label}](${repo}/blob/${revision}/${path})`;
  }
  return [link(entry[kind]), ...Object.entries(entry.variants ?? {}).map(([name, variant]) => link(variant[kind], `${name} `))].join(', ');
}

export function inventoryMarkdown() {
  return `# DADS coverage\n\nReference: [Digital Agency Design System β ${catalog.version}](${catalog.guide}); ${catalog.components.length} entries. Source snapshots are pinned in [core/sources.json](../core/sources.json). A dash means no corresponding snippet in that snapshot, not an unimplemented item. See [notices and terms](../licenses/NOTICE.md). The two deprecated guides remain opt-in legacy items. Image Slider is a documented use of Carousel.\n\nEach ID is also the React registry name and the basename of its example and browser tests (component, E2E or both). The shared [catalog](../core/catalog.json) contains the states and checks to preserve when editing each item. [Architecture](architecture.md) explains native vs SDK behavior choices. The [verification matrix](verification-matrix.md) records the observed outcome for each item.\n\n| ID / guide | Group | Official React | Official HTML | Required behavior |\n|---|---|---|---|---|\n` + catalog.components.map(c => `| [${c.id}](${catalog.guide}${c.id}/)${c.deprecated ? ' (deprecated)' : ''} | ${c.group} | ${reference(c.id, 'react')} | ${reference(c.id, 'html')} | ${c.behavior} |`).join('\n') + '\n';
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await writeFile(new URL('docs/inventory.md', root), inventoryMarkdown());
}
