#!/usr/bin/env node
// Runs the health workflow's alert step with a stand-in for curl. The step has
// to send an alert when the checks fail and also when they never ran.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const workflow = readFileSync('.github/workflows/production-health-v2.yml', 'utf8');
const step = workflow.split(/^(?= {6}- )/m).find((block) => block.includes('name: Notify ntfy on production health failure'));
assert.ok(step, 'the alert step is missing');
assert.ok(
	step.includes("\n        if: always() && steps.production_health.outcome != 'success'\n"),
	'the alert step must also run after a failed setup step and after the job time limit',
);
assert.ok(
	step.includes('\n          HEALTH_OUTCOME: ${{ steps.production_health.outcome }}\n'),
	'the alert step must read the outcome of the checks',
);

const runMarker = '        run: |\n';
const script = [];
for (const line of step.slice(step.indexOf(runMarker) + runMarker.length).split('\n')) {
	if (line.length > 0 && !line.startsWith('          ')) break;
	script.push(line.slice(10));
}

function alert({ outcome, output, topic = 'https://ntfy.invalid/fixture' }) {
	const dir = mkdtempSync(join(process.env.TEST_TMPDIR ?? tmpdir(), 'health-alert-'));
	try {
		writeFileSync(
			join(dir, 'curl'),
			'#!/usr/bin/env bash\nfor arg in "$@"; do\n  echo "${arg}"\n  if [[ "${arg}" == @* ]]; then cat "${arg#@}"; fi\ndone >sent.txt\n',
			{ mode: 0o755 },
		);
		if (output !== undefined) writeFileSync(join(dir, 'production-health-output.txt'), output);
		const result = spawnSync('bash', ['-e', '-c', script.join('\n')], {
			cwd: dir,
			encoding: 'utf8',
			env: {
				PATH: `${dir}${delimiter}${process.env.PATH}`,
				TMPDIR: dir,
				HEALTH_OUTCOME: outcome,
				NTFY_TOPIC_URL: topic,
				GITHUB_SERVER_URL: 'https://github.invalid',
				GITHUB_REPOSITORY: 'fixture/blog',
				GITHUB_RUN_ID: '1',
				GITHUB_REF_NAME: 'main',
				GITHUB_SHA: 'a'.repeat(40),
			},
		});
		assert.equal(result.status, 0, `outcome ${outcome}: the alert step failed: ${result.error ?? result.stderr}`);
		const sent = join(dir, 'sent.txt');
		return existsSync(sent) ? readFileSync(sent, 'utf8') : null;
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const failed = alert({ outcome: 'failure', output: 'fixture: apex check failed\n' });
assert.match(failed, /^Title: production-health FAILED - /m);
assert.match(failed, /fixture: apex check failed/);

// A setup step failed, so the checks were skipped and wrote no file.
const skipped = alert({ outcome: 'skipped' });
assert.match(skipped, /^Title: production-health DID NOT FINISH - /m);
assert.match(skipped, /The checks wrote no output/);
assert.match(skipped, /actions\/runs\/1/);

// The job hit its time limit while the checks ran.
const cancelled = alert({ outcome: 'cancelled', output: 'fixture: partial output\n' });
assert.match(cancelled, /^Title: production-health DID NOT FINISH - /m);
assert.match(cancelled, /fixture: partial output/);

assert.equal(alert({ outcome: 'failure', topic: '' }), null, 'no topic means no request');
console.log('production health alert fixtures passed');
