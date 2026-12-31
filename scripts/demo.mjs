import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { isInstalled } from './installed.mjs';

// Starts the back end and the shop together, with the people of the demo. Ctrl+C stops both.
const SHOP_PORT = process.env.PORT ?? '3000';
const API_PORT = process.env.API_PORT ?? '5000';
const SHOP = `http://localhost:${SHOP_PORT}`;
const API = `http://localhost:${API_PORT}`;
const NEXT = 'node_modules/next/dist/bin/next';
const WAIT_MS = 60_000;

const shop = resolve(import.meta.dirname, '..');
const backEnd = resolve(process.env.BACKEND_DIR ?? resolve(shop, '../food-cart-backend'));
const running = new Set();

function stopAll(why) {
  for (const child of running) child.kill();
  if (why) console.error(`\n${why}\n`);
  process.exit(why ? 1 : 0);
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stopAll());

/** Runs a program next to this one, and says afterwards how it ended. */
function start(program, words, cwd, env = {}, shell = false) {
  const child = spawn(program, words, { cwd, env: { ...process.env, ...env }, shell, stdio: 'inherit' });
  running.add(child);
  return new Promise((done) =>
    child.on('exit', (code) => {
      running.delete(child);
      done(code);
    }),
  );
}

/** `npm` is a script on Windows, and scripts need a shell. The words are fixed, so nothing can slip in. */
async function install(folder) {
  if (isInstalled(folder)) return;
  console.log(`Installing ${folder}`);
  if ((await start('npm ci', [], folder, {}, true)) !== 0) stopAll(`npm ci failed in ${folder}.`);
}

async function waitFor(address) {
  const end = Date.now() + WAIT_MS;
  while (Date.now() < end) {
    const isUp = await fetch(address).then(
      (answer) => answer.ok,
      () => false,
    );
    if (isUp) return;
    await new Promise((next) => setTimeout(next, 300));
  }
  stopAll(`${address} did not answer.`);
}

if (!existsSync(resolve(backEnd, 'package.json')))
  stopAll(
    `There is no back end in ${backEnd}.\n` +
      'Clone https://github.com/Malitthh/food-cart-backend next to this folder, or name its folder in BACKEND_DIR.',
  );
await install(backEnd);
await install(shop);

const inBackEnd = { PORT: API_PORT, WEB_ORIGINS: SHOP };
start(process.execPath, ['src/demo.js'], backEnd, inBackEnd).then((code) =>
  stopAll(`The back end stopped with code ${code}.`),
);
await waitFor(`${API}/api/v1/health`);

const inShop = { API_URL: API, SHOW_DEMO_ACCOUNTS: 'true' };
if ((await start(process.execPath, [NEXT, 'build'], shop, inShop)) !== 0) stopAll('The shop did not build.');
// Its passwords are public, so only this computer may open it.
const nextStart = [NEXT, 'start', '--hostname', '127.0.0.1', '--port', SHOP_PORT];
start(process.execPath, nextStart, shop, inShop).then((code) =>
  stopAll(`The shop stopped with code ${code}.`),
);
await waitFor(`${SHOP}/sign-in`);
console.log(`\n  Open ${SHOP}\n  Ctrl+C stops everything.\n`);
