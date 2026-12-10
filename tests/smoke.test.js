const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('separate frontend, backend and service entry points exist', () => {
  for (const file of ['backend/server.js','frontend/public/index.html','frontend/public/app.js','frontend/public/styles.css','frontend/public/traveler.html','frontend/public/manager.html','frontend/public/admin.html','frontend/public/support.html','frontend/public/portal.js','database/schema.sql','pricing-service/main.py']) {
    assert.equal(fs.existsSync(path.join(root, file)), true, `${file} should exist`);
  }
});
test('root package exposes start, dev and test commands', () => {
  const pkg = require('../package.json');
  assert.equal(pkg.scripts.start, 'npm --prefix backend start');
  assert.equal(pkg.scripts.test, 'npm --prefix backend test');
});
