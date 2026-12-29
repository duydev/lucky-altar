import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { buildManifest } from '../tools/update-manifest.js';
import { changelogSection, check, nextVersion, releaseChangelog } from '../tools/version.js';

const CHANGELOG = `# Changelog

## [Unreleased]

### Added

- Something

## [1.0.0] - 2026-01-01

- First

[Unreleased]: https://github.com/duydev/lucky-altar/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/duydev/lucky-altar/releases/tag/v1.0.0
`;

test('all manifests in the repository agree on the version', () => {
  assert.deepEqual(check().problems, []);
});

test('versions are bumped according to semver', () => {
  assert.equal(nextVersion('1.2.3', 'patch'), '1.2.4');
  assert.equal(nextVersion('1.2.3', 'minor'), '1.3.0');
  assert.equal(nextVersion('1.2.3', 'major'), '2.0.0');
  assert.equal(nextVersion('1.3.0-beta.1', 'patch'), '1.3.0');
  assert.equal(nextVersion('1.2.3', '2.0.0-rc.1'), '2.0.0-rc.1');
  for (const bad of ['1.2', 'v1.2.3', '01.2.3', undefined]) {
    assert.throws(() => nextVersion('1.2.3', bad));
  }
});

test('releasing moves unreleased notes under the new version', () => {
  const result = releaseChangelog(CHANGELOG, '1.1.0', '1.0.0', '2026-02-03');
  assert.match(result, /## \[Unreleased\]\n\n## \[1\.1\.0\] - 2026-02-03\n\n### Added/);
  assert.equal(changelogSection(result, '1.1.0'), '### Added\n\n- Something');
  assert.equal(changelogSection(result, 'Unreleased'), '');
  assert.equal(changelogSection(result, '1.0.0'), '- First');
  assert.match(
    result,
    /\[Unreleased\]: .+\/v1\.1\.0\.\.\.HEAD\n\[1\.1\.0\]: .+\/v1\.0\.0\.\.\.v1\.1\.0/,
  );
});

test('an empty or repeated release is refused', () => {
  const released = releaseChangelog(CHANGELOG, '1.1.0', '1.0.0', '2026-02-03');
  assert.throws(() => releaseChangelog(released, '1.2.0', '1.1.0', '2026-02-04'), /nothing/);
  assert.throws(() => releaseChangelog(CHANGELOG, '1.0.0', '1.0.0', '2026-02-04'), /already/);
});

test('the update manifest needs every package and its signature', () => {
  const directory = mkdtempSync(join(tmpdir(), 'lucky-altar-'));
  try {
    const add = (suffix) => {
      writeFileSync(join(directory, `LuckyAltar-1.1.0-${suffix}`), '');
      writeFileSync(join(directory, `LuckyAltar-1.1.0-${suffix}.sig`), 'signed\n');
    };
    add('windows-x64-setup.exe');
    add('linux-x64.AppImage');
    assert.throws(() => buildManifest(directory, '1.1.0', 'notes'), /macos/);
    add('macos-universal.app.tar.gz');
    const { platforms } = buildManifest(directory, '1.1.0', 'notes');
    assert.deepEqual(platforms['windows-x86_64'], {
      signature: 'signed',
      url: 'https://github.com/duydev/lucky-altar/releases/download/v1.1.0/LuckyAltar-1.1.0-windows-x64-setup.exe',
    });
    assert.equal(Object.keys(platforms).length, 4);
  } finally {
    rmSync(directory, { recursive: true });
  }
});
