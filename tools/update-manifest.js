// Writes latest.json, which installed desktop apps read to find updates.
//
// Usage: node tools/update-manifest.js DIR VERSION
// DIR holds the release files, including the .sig file of each updatable package.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { changelogSection } from './version.js';

const DOWNLOADS = 'https://github.com/duydev/lucky-altar/releases/download';
const PACKAGES = {
  'windows-x86_64': 'windows-x64-setup.exe',
  'linux-x86_64': 'linux-x64.AppImage',
  'darwin-x86_64': 'macos-universal.app.tar.gz',
  'darwin-aarch64': 'macos-universal.app.tar.gz',
};

export function buildManifest(directory, version, notes, date = new Date()) {
  const platforms = {};
  for (const [platform, suffix] of Object.entries(PACKAGES)) {
    const file = `LuckyAltar-${version}-${suffix}`;
    const signature = join(directory, `${file}.sig`);
    for (const needed of [join(directory, file), signature]) {
      if (!existsSync(needed)) throw new Error(`Missing ${needed}`);
    }
    platforms[platform] = {
      signature: readFileSync(signature, 'utf8').trim(),
      url: `${DOWNLOADS}/v${version}/${file}`,
    };
  }
  return { version, notes, pub_date: date.toISOString(), platforms };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [directory, version] = process.argv.slice(2);
  const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
  const manifest = buildManifest(directory, version, changelogSection(changelog, version));
  writeFileSync(join(directory, 'latest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
}
