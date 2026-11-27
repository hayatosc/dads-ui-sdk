import { execFileSync, fork } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { closeSync, openSync } from 'node:fs';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { inspectCatalogue } from './inspect-catalogue.mjs';

const here = fileURLToPath(new URL('../', import.meta.url));
process.chdir(here);
const directory = '.artifacts/verifier';
await mkdir(directory, { recursive: true });
const state = `${directory}/session.json`;
const cmd = process.argv[2];
if (cmd === 'doctor') {
  const bin = process.env.CHROME_PATH ?? chromium.executablePath();
  await access(bin);
  console.log(`Node ${process.versions.node}; ${execFileSync(bin, ['--version'], { encoding: 'utf8' }).trim()}`);
  for (const tool of ['tsrs', 'oxlint', 'shadcn']) console.log(`${tool}: ${execFileSync(`node_modules/.bin/${tool}`, ['--version'], { encoding: 'utf8' }).trim()}`);
} else if (cmd === 'start') {
  try { await access(state); throw Error(`Existing verifier session: run stop first (${state})`); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  execFileSync(process.execPath, ['scripts/build-registry.mjs'], { stdio: 'inherit' });
  execFileSync('node_modules/.bin/vite', ['build'], { stdio: 'inherit' });
  const log = openSync(`${directory}/server.log`, 'a');
  const token = randomUUID();
  const child = fork(fileURLToPath(import.meta.url), ['host'], { detached: true, stdio: ['ignore', log, log, 'ipc'], env: { ...process.env, DADS_SESSION: token } });
  closeSync(log);
  const url = await new Promise((ok, fail) => { child.once('message', ok); child.once('error', fail); child.once('exit', code => fail(Error(`Preview exited ${code}: see ${directory}/server.log`))); });
  await writeFile(state, JSON.stringify({ url, token }), { mode: 0o600 });
  child.disconnect(); child.unref();
  console.log(`Catalogue and registry: ${url}`);
} else if (cmd === 'host' && process.send) {
  const port = Number(process.env.DADS_PREVIEW_PORT ?? 4328);
  const server = await preview({ preview: { host: '127.0.0.1', port, strictPort: true }, plugins: [{ name: 'local-verifier-lifecycle', configurePreviewServer(server) {
    server.middlewares.use('/_verify/stop', (request, response) => {
      if (request.method !== 'POST' || request.headers['x-dads-session'] !== process.env.DADS_SESSION) { response.writeHead(403).end(); return; }
      response.end('stopped', () => { void server.close(); });
    });
  } }] });
  process.send(`http://127.0.0.1:${server.httpServer.address().port}`);
} else if (cmd === 'exercise' || cmd === 'capture' || cmd === 'stop') {
  const { url, token } = JSON.parse(await readFile(state, 'utf8'));
  if (cmd === 'stop') {
    const response = await fetch(`${url}/_verify/stop`, { method: 'POST', headers: { 'x-dads-session': token } });
    if (!response.ok) throw Error(`Preview refused stop: ${response.status}`);
    await rm(state); console.log('Stopped the verifier preview.');
  } else {
    const { values } = parseArgs({ args: process.argv.slice(3), options: { id: { type: 'string' }, width: { type: 'string' } } });
    await inspectCatalogue(url, { ...values, capture: cmd === 'capture' });
  }
} else throw Error('Usage: node scripts/verify.mjs doctor|start|exercise|capture|stop [--id button] [--width 320]');
