const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const source = readFileSync(new URL('../app.js', require('node:url').pathToFileURL(__filename)), 'utf8');
const now = Date.now();
const day = 86400000;

function question(id, kind, age, topic = 'Synthetic topic') {
  return {
    id, kind, topic, question: 'Synthetic question ' + id,
    options: ['A', 'B'], correct: 0, explanations: ['Correct', 'Incorrect'],
    memory: 'Synthetic memory rule',
    ...(age === null ? {} : { created_at: new Date(now - age * day).toISOString() }),
  };
}

function app(data) {
  const elements = { nav: {}, view: {} };
  const context = vm.createContext({
    localStorage: { getItem: () => JSON.stringify(data), setItem() {} },
    document: { addEventListener() {}, getElementById: id => elements[id] },
    window: { addEventListener() {}, scrollTo() {} },
    navigator: {}, clearTimeout, setTimeout, elements,
  });
  vm.runInContext(source.replace(/^cloudBoot\(\);$/m, ''), context);
  return code => vm.runInContext(code, context);
}

test('recent questions use server dates, and Unanswered counts only course questions without attempts', () => {
  const questions = [
    question('old', 'Original', 15), question('practice', 'Practice', 1),
    question('undated', 'Original', null), question('new', 'Original', 0),
  ];
  const run = app({ questions, history: [{ id: 'new', ok: false }], review: { new: { stage: 0 } } });
  run('go("New")');
  assert.match(run('elements.view.innerHTML'), /Recently Added/);
  const screen = run('elements.view.innerHTML');
  assert.match(screen, /Unanswered · 2/);
  assert.ok(screen.indexOf('Study Unanswered') < screen.indexOf('Recently Added'));
  assert.match(screen, /Study Unanswered<\/button>\s*<details>/);
  assert.equal(run('recentQuestions().map(q => q.id).join()'), 'new,old');
  run('studyNewQuestions()');
  assert.equal(run('session.items.map(it => it.q.id).join()'), 'new');
  run('studyUnanswered()');
  assert.equal(run('session.items.map(it => it.q.id).join()'), 'old,undated');
  assert.equal(run('db.review.new.stage'), 0);
});

test('topic practice uses other original questions on the same topic', () => {
  const questions = [
    question('original', 'Original', 0), question('linked', 'Practice', 1, 'Another topic'),
    question('same', 'Original', 1), question('other', 'Original', 1, 'Another topic'),
  ];
  const run = app({ questions, history: [], links: [{ original_id: 'original', practice_id: 'linked' }] });
  run('practiceTopic("original")');
  assert.equal(run('session.items.map(it => it.q.id).join()'), 'same');
  run('practiceTopic("same")');
  assert.equal(run('session.items.map(it => it.q.id).join()'), 'original');
});

test('sync adopts server creation dates for existing and newly uploaded IDs', async () => {
  const questions = [question('existing', 'Original', null), question('new', 'Practice', 5)];
  const attempt = { id: 'existing', ok: true, selected: 0, time: now, attemptId: '11111111-1111-4111-8111-111111111111' };
  const run = app({ questions, history: [attempt], review: { existing: { stage: 1, due: now + day } } });
  await run(`
    cloudUser = { id: 'synthetic-user' };
    cloudReady = true;
    cloudClient = { auth: { getUser: async () => ({ data: { user: cloudUser } }) } };
    const date = new Date().toISOString();
    let uploaded;
    cloudRead = async (table, columns) => {
      if (table !== 'questions') return [];
      if (!columns.includes('created_at')) throw Error('Missing creation date');
      if (columns === 'id,created_at') return [{ id: 'new', created_at: date }];
      return [{ ...db.questions[0], created_at: date }];
    };
    cloudWrite = async (table, rows) => { if (table === 'questions') uploaded = rows; };
    cloudSyncClick(false)
  `);
  assert.equal(run('cloudStatus'), 'Synced');
  assert.equal(run('db.questions.map(q => q.id).join()'), 'existing,new');
  assert.equal(run('db.questions.every(q => q.created_at === date)'), true);
  assert.equal(run('uploaded.length'), 1);
  assert.equal(run('Object.hasOwn(uploaded[0], "created_at")'), false);
  assert.equal(run('db.history.length'), 1);
  assert.equal(run('db.review.existing.stage'), 1);
});

test('a new ChatGPT package imports original questions and keeps legacy progress', () => {
  const existing = question('legacy', 'Practice', null);
  const history = [{ id: 'legacy', ok: true }];
  const run = app({ questions: [existing], history });
  const pack = {
    format: 'study-lab-package-v1',
    questions: ['course', 'extra'].map((id, index) => ({
      ...question(id, index ? 'Practice' : 'Original', null),
      example: 'Synthetic example',
    })),
    links: [{ original_id: 'course', practice_id: 'extra' }],
  };
  const result = run('mergeChatPackage(db, ' + JSON.stringify(pack) + ')');
  assert.equal(result.data.questions.map(q => q.id).join(), 'legacy,course');
  assert.equal(result.data.history[0].id, 'legacy');
});
