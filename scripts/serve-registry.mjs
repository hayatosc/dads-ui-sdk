import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function registryServer(directory) {
  return createServer(async (request, response) => {
    const match = /^\/r\/([a-z][a-z0-9-]*)\.json(?:\?[^#]*)?$/.exec(request.url ?? '');
    if (!match || !['GET', 'HEAD'].includes(request.method)) { response.writeHead(404).end(); return; }
    try {
      const bytes = await readFile(resolve(directory, `${match[1]}.json`));
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(request.method === 'HEAD' ? undefined : bytes);
    } catch { response.writeHead(404).end(); }
  });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const port = Number(process.env.PORT ?? 4321);
  registryServer(process.env.REGISTRY_DIR ?? 'public/r').listen(port, '127.0.0.1', () => console.log(`Registry: http://127.0.0.1:${port}/r/registry.json`));
}
