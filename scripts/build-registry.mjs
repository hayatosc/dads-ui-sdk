import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { parse } from '@babel/parser';
import { parse as parseCss } from 'postcss';
import { registryItemSchema, registrySchema } from 'shadcn/schema';
import { catalog, root } from './inventory.mjs';

const version = JSON.parse(await readFile(new URL('package.json', root), 'utf8')).dependencies;
const alphabetic = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const uiDir = new URL('registry/react/', root);
const meta = new Map(catalog.components.map(component => [component.id, component]));

function sourceImports(path, content) {
  if (!/\.tsx?$/.test(path)) return [];
  const ast = parse(content, { sourceType: 'module', plugins: ['typescript', 'jsx'] });
  return ast.program.body.flatMap(node => {
    if (['ImportDeclaration', 'ExportAllDeclaration', 'ExportNamedDeclaration'].includes(node.type) && node.source) return [node.source.value];
    return [];
  });
}

export async function buildRegistry({ only, base } = {}) {
  const files = (await readdir(uiDir)).sort();
  const groups = new Map();
  const deps = new Map();
  const items = new Map();
  const ref = id => base ? `${base.replace(/\/$/, '')}/${id}.json` : `@dads/${id}`;
  const text = async path => readFile(new URL(path, root), 'utf8');
  function add(id, description, payload, links = [], packages = [], options = {}) {
    deps.set(id, links);
    const item = { $schema: 'https://ui.shadcn.com/schema/registry-item.json', name: id,
      type: meta.has(id) ? 'registry:ui' : 'registry:lib', title: meta.get(id)?.label ?? id, description,
      ...options, registryDependencies: [...new Set(links)].sort(alphabetic).map(ref), dependencies: [...new Set(packages)].sort(alphabetic), files: payload };
    registryItemSchema.parse(item);
    items.set(id, item);
  }
  const file = (path, content, target = basename(path)) => ({ path, content, type: 'registry:file', target: `@ui/dads/${target}` });
  const notices = (await readdir(new URL('licenses/', root))).sort();
  add('notices', 'Third-party notices and permissions. Keep these with redistributed source.', await Promise.all(notices.map(async name => file(`licenses/${name}`, await text(`licenses/${name}`)))));
  const theme = {};
  const stylesheet = parseCss(await text('registry/tailwind.css'), { from: 'registry/tailwind.css' });
  stylesheet.walkAtRules('theme', rule => {
    if (rule.params !== 'inline') throw rule.error('The installed theme must resolve tokens at their point of use');
    rule.walkDecls(/^--/, ({ prop, value }) => { theme[prop.slice(2)] = value; });
  });
  add('dads-theme', 'Locally editable DADS design tokens and Tailwind utilities.', [file('core/dads-theme.css', await text('core/dads-theme.css'))], ['notices'], [], { cssVars: { theme } });
  for (const path of files) {
    if (path === 'dads-theme.css') continue;
    if (!/^[a-z][a-z0-9.-]+\.(css|tsx?|json)$/.test(path)) throw Error(`Unsupported registry source: ${path}`);
    const [id] = path.split('.');
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(path);
  }
  for (const [id, paths] of groups) {
    const links = new Set(['notices']);
    const packages = new Set();
    const payload = [];
    for (const path of paths) {
      const content = await text(`registry/react/${path}`);
      for (const imp of sourceImports(path, content)) {
        if (imp.startsWith('./')) {
          const target = imp.slice(2);
          if (![target, `${target}.ts`, `${target}.tsx`, `${target}.json`].some(name => files.includes(name))) throw Error(`${path}: unresolved ${imp}`);
          const other = target.split('.')[0];
          if (other !== id) links.add(other);
        } else if (imp !== 'react' && !imp.startsWith('react/') && imp !== 'react-dom' && !imp.startsWith('react-dom/')) {
          const pkg = imp.split('/').slice(0, imp.startsWith('@') ? 2 : 1).join('/');
          if (!version[pkg]) throw Error(`${path}: unpinned package ${pkg}`);
          packages.add(`${pkg}@${version[pkg]}`);
          if (pkg === '@ui-sdk/react') packages.add(`@ui-sdk/core@${version['@ui-sdk/core']}`);
        }
      }
      payload.push(file(`registry/react/${path}`, content));
    }
    if (links.has('dads-theme')) links.delete('notices');
    add(id, meta.get(id)?.behavior ?? `Shared ${id} support for the React adapter.`, payload, [...links], [...packages]);
  }
  const included = new Set();
  function visit(id, trail = []) {
    if (trail.includes(id)) throw Error(`Registry cycle: ${[...trail, id].join(' -> ')}`);
    if (included.has(id)) return;
    if (!items.has(id)) throw Error(`Missing registry item: ${id}`);
    for (const dep of deps.get(id)) visit(dep, [...trail, id]);
    included.add(id);
  }
  for (const id of only ? [only] : [...meta.keys(), 'agent-bridge', ...items.keys()]) visit(id);
  const selected = [...included].sort(alphabetic).map(id => items.get(id));
  const index = { $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'dads', homepage: base ? new URL(base).origin : 'http://127.0.0.1:4321', items: selected.map(({ files, ...item }) => ({ ...item, files: files.map(({ content: _content, ...rest }) => rest) })) };
  registrySchema.parse(index);
  return { index, items: selected };
}

async function previousItemNames(indexPath) {
  let source;
  try { source = await readFile(indexPath, 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  const previous = registrySchema.parse(JSON.parse(source));
  if (previous.name !== 'dads') throw Error(`Not a DADS registry: ${indexPath}`);
  return previous.items.map(({ name }) => {
    if (!/^[a-z][a-z0-9-]*$/.test(name) || name === 'registry') throw Error(`Invalid previous registry item name: ${name}`);
    return name;
  });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const { values } = parseArgs({ options: { item: { type: 'string' }, out: { type: 'string', default: 'public/r' }, base: { type: 'string' } } });
  const { index, items } = await buildRegistry({ only: values.item, base: values.base });
  await mkdir(values.out, { recursive: true });
  const indexPath = resolve(values.out, 'registry.json');
  const previous = await previousItemNames(indexPath);
  const current = new Set(items.map(item => item.name));
  for (const item of items) await writeFile(resolve(values.out, `${item.name}.json`), `${JSON.stringify(item, null, 2)}\n`);
  for (const name of previous) if (!current.has(name)) await rm(resolve(values.out, `${name}.json`), { force: true });
  await writeFile(indexPath, `${JSON.stringify(index, null, 2)}\n`);
  console.log(`${items.length} registry items built in ${values.out}`);
}
