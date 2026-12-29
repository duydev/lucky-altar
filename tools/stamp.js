// Build step of the web deploy: records the commit so the page can show which build it is.
// Does nothing without CF_PAGES_COMMIT_SHA, which Cloudflare Pages sets.
import { writeFileSync } from 'node:fs';

const commit = process.env.CF_PAGES_COMMIT_SHA ?? '';
if (/^[0-9a-f]{40}$/.test(commit)) {
  const file = new URL('../web/js/build.js', import.meta.url);
  writeFileSync(file, `export const COMMIT = '${commit.slice(0, 7)}';\n`);
  console.log(`Stamped ${commit.slice(0, 7)}`);
}
