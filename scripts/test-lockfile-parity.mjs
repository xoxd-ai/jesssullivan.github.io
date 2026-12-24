// package-lock.json is the npm authority and the hosted build installs from it.
// pnpm-lock.yaml is the rules_js lock every Bazel target installs from
// (MODULE.bazel npm_translate_lock). When the two disagree on a direct
// dependency, the Bazel gates and the local production artifact test and ship
// a different version from the hosted build. TIN-8867 raised DOMPurify in
// package-lock.json only, so Bazel kept the version the audit flagged.
// This test fails when any importer's direct registry dependency resolves to a
// different version in the two locks, or when a pnpm importer specifier no
// longer matches the package.json range npm recorded (TIN-8867, TIN-8594).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = process.env.LOCKFILE_PARITY_ROOT ?? fileURLToPath(new URL('..', import.meta.url));
const read = (name) => readFileSync(`${root}/${name}`, 'utf8');
const SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies'];
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

// The pnpm lock is machine-written YAML with a fixed layout, so a line reader
// is enough and keeps the test free of a YAML dependency.
export function pnpmImporters(text) {
	const importers = {};
	let inImporters = false;
	let importer = null;
	let section = null;
	let name = null;
	for (const line of text.split('\n')) {
		if (/^\S/.test(line)) {
			inImporters = line === 'importers:';
			continue;
		}
		if (!inImporters) continue;
		let match;
		if ((match = /^ {2}(\S.*):$/.exec(line))) {
			importer = match[1].replace(/^'(.*)'$/, '$1');
			importers[importer] = {};
			section = null;
		} else if ((match = /^ {4}(\w+):$/.exec(line))) {
			section = SECTIONS.includes(match[1]) ? match[1] : null;
		} else if (section && (match = /^ {6}(\S.*):$/.exec(line))) {
			name = match[1].replace(/^'(.*)'$/, '$1');
		} else if (section && name && (match = /^ {8}(specifier|version): (.+)$/.exec(line))) {
			const value = match[2].replace(/^'(.*)'$/, '$1');
			const entry = (importers[importer][name] ??= {});
			if (match[1] === 'specifier') entry.specifier = value;
			else entry.version = value.replace(/\(.*$/, '');
		}
	}
	return importers;
}

// npm resolves a workspace dependency in the workspace's own node_modules first,
// then in the root node_modules.
export function npmVersion(lock, importer, name) {
	const prefix = importer === '.' ? '' : `${importer}/`;
	for (const key of [`${prefix}node_modules/${name}`, `node_modules/${name}`]) {
		const entry = lock.packages[key];
		if (entry && !entry.link) return entry.version;
	}
	return undefined;
}

export function mismatches(npmLock, pnpmText) {
	const importers = pnpmImporters(pnpmText);
	const found = [];
	for (const [importer, deps] of Object.entries(importers)) {
		const manifest = npmLock.packages[importer === '.' ? '' : importer];
		if (!manifest) {
			found.push(`${importer}: importer missing from package-lock.json`);
			continue;
		}
		for (const [name, { specifier, version: pnpmVersion }] of Object.entries(deps)) {
			const wanted = SECTIONS.map((section) => manifest[section]?.[name]).find(Boolean);
			if (wanted !== specifier)
				found.push(`${importer} ${name}: package.json ${wanted ?? 'missing'}, pnpm-lock.yaml specifier ${specifier}`);
			// link:, file: and tarball URL resolutions carry no registry version.
			if (!SEMVER.test(pnpmVersion)) continue;
			const npmResolved = npmVersion(npmLock, importer, name);
			if (npmResolved !== pnpmVersion)
				found.push(`${importer} ${name}: package-lock.json ${npmResolved ?? 'missing'}, pnpm-lock.yaml ${pnpmVersion}`);
		}
	}
	return found;
}

if (process.env.LOCKFILE_PARITY_SKIP_REPO !== '1') {
	test('package-lock.json and pnpm-lock.yaml agree on every direct registry dependency', () => {
		const npmLock = JSON.parse(read('package-lock.json'));
		const pnpmText = read('pnpm-lock.yaml');
		const importers = pnpmImporters(pnpmText);
		assert.ok(Object.keys(importers['.'] ?? {}).length > 20, 'root importer parsed from pnpm-lock.yaml');
		assert.ok(importers['.'].dompurify, 'dompurify is a direct root dependency in pnpm-lock.yaml');
		assert.deepEqual(mismatches(npmLock, pnpmText), [], 'regenerate pnpm-lock.yaml with pnpm 9.15.9 --lockfile-only');
	});

	test('every package.json workspace is a pnpm importer', () => {
		const importers = pnpmImporters(read('pnpm-lock.yaml'));
		const npmLock = JSON.parse(read('package-lock.json'));
		const workspaces = Object.keys(npmLock.packages).filter(
			(key) => key.startsWith('packages/') && !key.includes('node_modules'),
		);
		for (const workspace of workspaces)
			assert.ok(importers[workspace], `${workspace} is missing from pnpm-lock.yaml importers`);
	});

	// The local production release refuses any DOMPurify other than the one it
	// names. Those names must follow the lock, or the release ships the old one.
	test('local release DOMPurify pins equal the locked version', () => {
		const locked = JSON.parse(read('package-lock.json')).packages['node_modules/dompurify'].version;
		const pins = {
			'scripts/run-sveltekit-vite-build-bazel.mjs': /sanitizer\.version !== '([^']+)'/g,
			'scripts/local-production-artifact.mjs': /manifest\.sanitizer !== '([^']+)'/g,
			'scripts/test-local-production-artifact.mjs': /sanitizer: '([^']+)'/g,
			'scripts/run-playwright-e2e-bazel.mjs': /manifest\.sanitizer !== '([^']+)'/g,
		};
		for (const [file, pattern] of Object.entries(pins)) {
			const found = [...read(file).matchAll(pattern)].map((match) => match[1]);
			assert.ok(found.length > 0, `${file} names no DOMPurify version`);
			for (const version of found) assert.equal(version, locked, `${file} pins DOMPurify ${version}, locked ${locked}`);
		}
	});
}

test('a version drift on a direct dependency is reported', () => {
	const npmLock = {
		packages: {
			'': { dependencies: { dompurify: '^3.4.16', marked: '^1.0.0', local: '0.0.1' } },
			'node_modules/dompurify': { version: '3.5.1' },
			'node_modules/marked': { version: '1.0.0' },
		},
	};
	const pnpmText = [
		"lockfileVersion: '9.0'",
		'',
		'importers:',
		'',
		'  .:',
		'    dependencies:',
		'      dompurify:',
		'        specifier: ^3.4.16',
		'        version: 3.4.16',
		'      marked:',
		'        specifier: ^1.0.0',
		'        version: 1.0.0(peer@2.0.0)',
		'      local:',
		'        specifier: 0.0.1',
		'        version: link:../local',
		'',
		'packages:',
		'',
		'  dompurify@3.4.16:',
		'    resolution: {integrity: sha512-x}',
	].join('\n');
	assert.deepEqual(mismatches(npmLock, pnpmText), ['. dompurify: package-lock.json 3.5.1, pnpm-lock.yaml 3.4.16']);
	npmLock.packages['node_modules/dompurify'].version = '3.4.16';
	assert.deepEqual(mismatches(npmLock, pnpmText), []);
	npmLock.packages[''].dependencies.dompurify = '^3.5.1';
	assert.deepEqual(mismatches(npmLock, pnpmText), [
		'. dompurify: package.json ^3.5.1, pnpm-lock.yaml specifier ^3.4.16',
	]);
});
