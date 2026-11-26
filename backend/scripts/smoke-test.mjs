// End-to-end check against a running backend and its real database.
// Usage (backend running with `npm run start:dev`):  npm run smoke
// Optional: API_URL=http://localhost:3000/api npm run smoke
//
// It creates a throwaway user (smoke_<timestamp>) and saves one score and one word for it.

const API = process.env.API_URL ?? 'http://localhost:3000/api';
const user = {
  username: `smoke_${Date.now()}`,
  displayName: 'Smoke Test',
  password: 'secret123',
};

let token = '';
let failed = 0;

async function call(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

async function step(name, fn) {
  try {
    const detail = await fn();
    console.log(`✔ ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failed++;
    console.log(`✘ ${name} — ${err.message}`);
  }
}

function expect(cond, msg) {
  if (!cond) throw new Error(msg);
}

console.log(`Testing ${API}\n`);

await step('health', async () => {
  const r = await call('GET', '/health');
  expect(r.status === 200, `status ${r.status} ${JSON.stringify(r.data)}`);
});

await step('register', async () => {
  const r = await call('POST', '/auth/register', user);
  expect(r.status === 201, `status ${r.status} ${JSON.stringify(r.data)}`);
  token = r.data.token;
  return `user ${r.data.user.username}`;
});

await step('register same username again is refused', async () => {
  const r = await call('POST', '/auth/register', user);
  expect(r.status === 409, `expected 409, got ${r.status}`);
});

await step('login with wrong password is refused', async () => {
  const r = await call('POST', '/auth/login', {
    username: user.username,
    password: 'wrong',
  });
  expect(r.status === 401, `expected 401, got ${r.status}`);
});

await step('login', async () => {
  const r = await call('POST', '/auth/login', {
    username: user.username,
    password: user.password,
  });
  expect(r.status === 200, `status ${r.status} ${JSON.stringify(r.data)}`);
  token = r.data.token;
});

await step('me', async () => {
  const r = await call('GET', '/auth/me');
  expect(
    r.status === 200 && r.data.username === user.username,
    `status ${r.status} ${JSON.stringify(r.data)}`,
  );
});

await step('save exam score', async () => {
  const r = await call('POST', '/scores', {
    game: 'exam',
    topic: 'animals',
    words: [
      { bg: 'куче', en: 'dog', answer: 'dog', correct: true },
      { bg: 'котка', en: 'cat', answer: 'cta', correct: false },
    ],
    durationSeconds: 42,
    examId: 'smoke-exam',
  });
  expect(r.status === 201, `status ${r.status} ${JSON.stringify(r.data)}`);
  expect(
    r.data.score.stars === 10,
    `expected 10 stars, got ${r.data.score.stars}`,
  );
  return `stars ${r.data.progress.stars}, streak ${r.data.progress.streak}`;
});

await step('progress', async () => {
  const r = await call('GET', '/scores/me/progress');
  expect(r.status === 200, `status ${r.status}`);
  expect(
    r.data.learnedWords.includes('dog'),
    `learnedWords ${JSON.stringify(r.data.learnedWords)}`,
  );
  expect(
    r.data.todayCorrect === 1 && r.data.streak === 1,
    JSON.stringify(r.data),
  );
});

await step('history', async () => {
  const r = await call('GET', '/scores/me');
  expect(
    r.status === 200 && r.data.length === 1,
    `status ${r.status}, ${r.data?.length} games`,
  );
});

await step('save word (twice, stored once)', async () => {
  await call('POST', '/words/me', { bg: 'куче', en: 'dog' });
  await call('POST', '/words/me', { bg: 'куче', en: 'dog' });
  const r = await call('GET', '/words/me');
  expect(
    r.status === 200 && r.data.length === 1,
    `status ${r.status}, ${r.data?.length} words`,
  );
});

for (const [text, from, to] of [
  ['куче', 'bg', 'en'],
  ['dog', 'en', 'bg'],
]) {
  await step(`translate ${from} → ${to} "${text}"`, async () => {
    const r = await call('POST', '/translate', { text, from, to });
    if (r.status === 503) return 'skipped: GOOGLE_TRANSLATE_API_KEY is not set';
    expect(r.status === 200, `status ${r.status} ${JSON.stringify(r.data)}`);
    return `"${r.data.translation}"${r.data.cached ? ' (from cache)' : ''}`;
  });
}

await step('exam settings', async () => {
  const r = await call('GET', '/settings/exam');
  expect(
    r.status === 200 && Number.isInteger(r.data.timeLimitMinutes),
    `status ${r.status} ${JSON.stringify(r.data)}`,
  );
  const put = await call('PUT', '/settings/exam', {
    timeLimitMinutes: r.data.timeLimitMinutes,
  });
  expect(
    put.status === 403,
    `normal user could change settings (status ${put.status})`,
  );
  return `time limit ${r.data.timeLimitMinutes} min`;
});

await step('normal user is refused admin routes', async () => {
  const r = await call('GET', '/admin/users');
  expect(r.status === 403, `expected 403, got ${r.status}`);
});

await step('admin can log in and list users', async () => {
  const userToken = token;
  const r = await call('POST', '/auth/login', {
    username: process.env.ADMIN_USERNAME ?? 'admin',
    password: process.env.ADMIN_PASSWORD ?? 'admin',
  });
  expect(
    r.status === 200,
    `admin login: status ${r.status} (is ADMIN_USERNAME/ADMIN_PASSWORD in .env?)`,
  );
  expect(r.data.user.role === 'admin', `role is "${r.data.user.role}"`);
  token = r.data.token;
  const list = await call('GET', '/admin/users');
  const settings = await call('GET', '/settings/exam');
  const put = await call('PUT', '/settings/exam', settings.data); // same value back
  token = userToken;
  expect(list.status === 200, `status ${list.status}`);
  expect(
    put.status === 200,
    `admin could not save settings (status ${put.status})`,
  );
  return `${list.data.length} users, settings saved`;
});

await step('API rejects requests without a token', async () => {
  token = '';
  const r = await call('GET', '/scores/me/progress');
  expect(r.status === 401, `expected 401, got ${r.status}`);
});

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
