/* Build the exact canonical distribution in the unprivileged preview-test checkout.
 * The privileged workflow uploads dist from a separate runner; the verify checkout
 * has sources but no dist. Never skip the existing byte-for-byte preview assertion.
 */
'use strict';
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

let buildPending;
async function readCanonicalPreviewHtml(root) {
  const output = path.join(root, 'dist', 'index.html');
  try {
    return await fs.readFile(output);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  if (!buildPending) {
    buildPending = Promise.resolve().then(() => {
      const result = spawnSync('pwsh', [
        '-NoLogo', '-NoProfile', '-File',
        path.join(root, 'scripts', 'check-repository.ps1')
      ], { cwd: root, encoding: 'utf8', timeout: 10 * 60 * 1000,
        maxBuffer: 32 * 1024 * 1024, windowsHide: true });
      if (result.error) throw result.error;
      if (result.status !== 0) {
        throw new Error(`Canonical preview build failed (exit ${result.status}):\n${result.stderr}\n${result.stdout}`);
      }
    });
  }
  await buildPending;
  return fs.readFile(output);
}

/* The embedded build manifest includes a wall-clock generatedAtUtc timestamp.
 * Normalize that field and its corresponding About label. Keep the PR revision,
 * source links and all other bytes in the digest.
 */
function previewBuildDigest(bytes) {
  const input = Buffer.from(bytes).toString('utf8');
  let timestamps = 0, displayed;
  let comparable = input.replace(
    /("generatedAtUtc"\s*:\s*")\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+(?:Z|[+-]\d{2}:\d{2})(")/g,
    (_match, before, after) => {
      timestamps++;
      const date = new Date(_match.slice(before.length, -after.length));
      assert.ok(Number.isFinite(date.getTime()), 'Expected a valid build time');
      displayed = date.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
      return before + '<build-time>' + after;
    }
  );
  assert.equal(timestamps, 1, 'Exactly one valid generatedAtUtc is expected in the canonical HTML');
  const about = /(<div data-bk-info\b[^>\r\n]*?\bdata-built=")([^"]*)(")/g;
  const fields = [...comparable.matchAll(about)];
  if (fields.length) {
    assert.equal(fields.length, 1, 'Expected a single About build time');
    assert.equal(fields[0][2], displayed, 'About build time must match the manifest');
    comparable = comparable.replace(about, '$1<build-time>$3');
  }
  return crypto.createHash('sha256').update(comparable, 'utf8').digest('hex');
}
module.exports = { readCanonicalPreviewHtml, previewBuildDigest };

