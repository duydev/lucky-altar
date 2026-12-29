// Version management. One number (https://semver.org) is shared by every manifest.
//
//   npm run version:bump -- patch|minor|major|1.2.3   update every file and CHANGELOG.md
//   npm run version:check                             fail if the files disagree
//   node tools/version.js notes 1.2.3                 print the changelog of one version
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/;
const UNRELEASED = '## [Unreleased]';
const REPOSITORY = 'https://github.com/duydev/lucky-altar';

/** Where the version is written. Each pattern captures the text before and after it. */
const FILES = {
  'package.json': /^( {2}"version": ")[^"]+(")/m,
  'package-lock.json': /^( {2,6}"version": ")[^"]+(",\n(?: {2}"lockfileVersion"| {6}"license"))/gm,
  'src-tauri/Cargo.toml': /^(\[package\]\nname = "lucky-altar"\nversion = ")[^"]+(")/m,
  'src-tauri/Cargo.lock': /^(name = "lucky-altar"\nversion = ")[^"]+(")/m,
  'web/js/version.js': /^(export const VERSION = ')[^']+(')/m,
};

const path = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));
const read = (name) => readFileSync(path(name), 'utf8');

export function nextVersion(current, change) {
  if (SEMVER.test(change)) return change;
  const [major, minor, patch] = current.split('-')[0].split('.').map(Number);
  // A pre-release such as 1.2.0-beta.1 becomes 1.2.0 on a patch bump.
  if (change === 'patch') return `${major}.${minor}.${current.includes('-') ? patch : patch + 1}`;
  if (change === 'minor') return `${major}.${minor + 1}.0`;
  if (change === 'major') return `${major + 1}.0.0`;
  throw new Error(`Expected patch, minor, major or a version such as 1.2.3, got "${change}"`);
}

/** Text between the heading of a version and the next heading or the link list. */
export function changelogSection(changelog, version) {
  const lines = changelog.split('\n');
  const start = lines.findIndex((line) => line.startsWith(`## [${version}]`));
  if (start < 0) return '';
  const end = lines.findIndex((line, i) => i > start && /^(## |\[[^\]]+\]: )/.test(line));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .join('\n')
    .trim();
}

/** Turns the "Unreleased" section into a dated release and starts a new empty one. */
export function releaseChangelog(changelog, version, previous, date) {
  if (!changelogSection(changelog, 'Unreleased')) {
    throw new Error('CHANGELOG.md has nothing under [Unreleased]. Describe the changes first.');
  }
  if (changelog.includes(`## [${version}]`)) {
    throw new Error(`CHANGELOG.md already has version ${version}`);
  }
  return changelog
    .replace(UNRELEASED, `${UNRELEASED}\n\n## [${version}] - ${date}`)
    .replace(
      /^\[unreleased\]: .*$/im,
      `[Unreleased]: ${REPOSITORY}/compare/v${version}...HEAD\n` +
        `[${version}]: ${REPOSITORY}/compare/v${previous}...v${version}`,
    );
}

function versionsIn(name) {
  const found = [...read(name).matchAll(new RegExp(FILES[name], 'gm'))];
  return found.map(([text, before, after]) =>
    text.slice(before.length, text.length - after.length),
  );
}

export function check() {
  const version = JSON.parse(read('package.json')).version;
  const problems = [];
  for (const name of Object.keys(FILES)) {
    const versions = versionsIn(name);
    const expected = name === 'package-lock.json' ? 2 : 1;
    if (versions.length !== expected || versions.some((v) => v !== version)) {
      problems.push(`${name}: found ${versions.join(', ') || 'no version'}, expected ${version}`);
    }
  }
  if (!SEMVER.test(version)) problems.push(`${version} is not a semantic version`);
  if (!changelogSection(read('CHANGELOG.md'), version)) {
    problems.push(`CHANGELOG.md has no notes for ${version}`);
  }
  return { version, problems };
}

function bump(change) {
  const { version: current, problems } = check();
  if (problems.length) throw new Error(problems.join('\n'));
  const version = nextVersion(current, change);
  if (version === current) throw new Error(`Already at ${version}`);
  // Prepare everything first, so an error leaves no file half changed.
  const date = new Date().toISOString().slice(0, 10);
  const output = {
    'CHANGELOG.md': releaseChangelog(read('CHANGELOG.md'), version, current, date),
  };
  for (const [name, pattern] of Object.entries(FILES)) {
    output[name] = read(name).replace(pattern, `$1${version}$2`);
  }
  for (const [name, text] of Object.entries(output)) writeFileSync(path(name), text);
  console.log(`${current} → ${version}

Next:
  git commit -am "Release v${version}"
  git tag v${version}
  git push origin main v${version}`);
}

function main([command, argument]) {
  if (command === 'bump') bump(argument);
  else if (command === 'notes') {
    const notes = changelogSection(read('CHANGELOG.md'), argument);
    if (!notes) throw new Error(`CHANGELOG.md has no notes for ${argument}`);
    console.log(notes);
  } else if (command === 'check') {
    const { version, problems } = check();
    if (problems.length) throw new Error(problems.join('\n'));
    console.log(version);
  } else throw new Error('Usage: node tools/version.js bump|check|notes');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
