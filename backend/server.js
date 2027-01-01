// Anonymous progress backup and class quiz statistics. No dependencies, no personal data.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const KEY = /^[\w-]{1,64}$/;
const MAX_BODY = 64 * 1024;
const MAX_PLAYERS = 2000;
const MAX_QUIZZES = 50;

export function createApp({ dataDir, allowedOrigins = [], teacherKey = '' }) {
  mkdirSync(dataDir, { recursive: true });
  const file = id => join(dataDir, `${id}.json`);
  const players = () => readdirSync(dataDir).filter(name => name.endsWith('.json'));

  function store(id, body) {
    const old = existsSync(file(id)) ? JSON.parse(readFileSync(file(id), 'utf8')) : null;
    if (!old && players().length >= MAX_PLAYERS) return false;
    const quizzes = new Map(Object.entries(old?.quizzes ?? {}));
    const { mealId, rounds } = body.quiz ?? {};
    if (KEY.test(mealId ?? '') && Array.isArray(rounds)) {
      quizzes.set(mealId, rounds.slice(0, 5)
        .filter(round => KEY.test(round?.id ?? '') && [10, 5, 2].includes(round.score))
        .map(({ id: question, score }) => ({ id: question, score })));
    }
    const record = {
      updatedAt: new Date().toISOString(),
      stars: Number.isInteger(body.stars) && body.stars >= 0 ? body.stars : 0,
      state: body.state,
      quizzes: Object.fromEntries([...quizzes].slice(-MAX_QUIZZES)),
    };
    writeFileSync(`${file(id)}.tmp`, JSON.stringify(record));
    renameSync(`${file(id)}.tmp`, file(id));
    return true;
  }

  function stats() {
    const questions = {};
    const names = players();
    for (const name of names) {
      const { quizzes } = JSON.parse(readFileSync(join(dataDir, name), 'utf8'));
      for (const round of Object.values(quizzes).flat()) {
        const row = (questions[round.id] ??= { answered: 0, firstTry: 0, secondTry: 0, missed: 0 });
        row.answered += 1;
        row[{ 10: 'firstTry', 5: 'secondTry', 2: 'missed' }[round.score]] += 1;
      }
    }
    return { players: names.length, questions };
  }

  function isTeacher(header = '') {
    const given = Buffer.from(header);
    const wanted = Buffer.from(`Bearer ${teacherKey}`);
    return teacherKey !== '' && given.length === wanted.length && timingSafeEqual(given, wanted);
  }

  return createServer((request, response) => {
    const origin = request.headers.origin;
    if (allowedOrigins.includes(origin)) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Vary', 'Origin');
      response.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, ngrok-skip-browser-warning');
    }
    const reply = (status, body) => {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(body ? JSON.stringify(body) : undefined);
    };

    if (request.method === 'OPTIONS') return reply(204);
    if (request.method === 'GET' && request.url === '/health') return reply(200, { ok: true });
    if (request.method === 'GET' && request.url === '/api/stats') {
      return isTeacher(request.headers.authorization) ? reply(200, stats()) : reply(401, { error: 'unauthorized' });
    }

    const id = request.url.match(/^\/api\/progress\/([^/]+)$/)?.[1];
    if (request.method !== 'PUT' || !ID.test(id ?? '')) return reply(404, { error: 'not found' });

    const chunks = [];
    let size = 0;
    request.on('data', chunk => {
      size += chunk.length;
      if (size <= MAX_BODY) chunks.push(chunk);
    });
    request.on('end', () => {
      if (size > MAX_BODY) return reply(413, { error: 'too large' });
      try {
        const body = JSON.parse(Buffer.concat(chunks));
        if (typeof body?.state !== 'object' || body.state === null) return reply(400, { error: 'bad request' });
        return store(id, body) ? reply(204) : reply(507, { error: 'full' });
      } catch (error) {
        return error instanceof SyntaxError ? reply(400, { error: 'bad request' }) : reply(500, { error: 'server error' });
      }
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8787);
  createApp({
    dataDir: process.env.DATA_DIR ?? 'data',
    allowedOrigins: (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173').split(',').map(value => value.trim()),
    teacherKey: process.env.TEACHER_KEY ?? '',
  }).listen(port, () => console.log(`Suku-Suku Hero API listening on ${port}`));
}
