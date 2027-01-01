import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createApp } from '../backend/server.js';

test('backend stores progress once per quiz and protects statistics', async t => {
  const dataDir = mkdtempSync(join(tmpdir(), 'suku-'));
  const server = createApp({ dataDir, allowedOrigins: ['https://game.test'], teacherKey: 'secret' });
  await new Promise(resolve => server.listen(0, resolve));
  t.after(() => { server.close(); rmSync(dataDir, { recursive: true, force: true }); });
  const url = `http://127.0.0.1:${server.address().port}`;
  const put = (id, body) => fetch(`${url}/api/progress/${id}`, { method: 'PUT', body });
  const body = JSON.stringify({
    state: {}, stars: 12,
    quiz: { mealId: 'meal-1', rounds: [{ id: 'drinks', score: 10 }, { id: 'plate', score: 0 }] },
  });
  const id = randomUUID();

  assert.equal((await put(id, body)).status, 204);
  assert.equal((await put(id, body)).status, 204);
  assert.equal((await put('../evil', body)).status, 404);
  assert.equal((await put(id, 'not json')).status, 400);
  assert.equal((await put(id, 'x'.repeat(70_000))).status, 413);
  assert.equal((await fetch(`${url}/api/stats`)).status, 401);

  const stats = await fetch(`${url}/api/stats`, { headers: { Authorization: 'Bearer secret', Origin: 'https://game.test' } });
  assert.equal(stats.headers.get('access-control-allow-origin'), 'https://game.test');
  assert.deepEqual(await stats.json(), {
    players: 1, questions: { drinks: { answered: 1, firstTry: 1, secondTry: 0, missed: 0 } },
  });
});
