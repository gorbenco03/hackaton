/**
 * End-to-end test: register users, set availability, trigger matching, confirm, chat, poll
 */

const BASE = 'http://localhost:3001';

async function req(method, path, body, token) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    console.error(`  ❌ ${method} ${path} → ${res.status}:`, JSON.stringify(data).slice(0, 200));
    return null;
  }
  return data;
}

function log(msg) { console.log(`\n${'─'.repeat(60)}\n${msg}`); }
function ok(msg) { console.log(`  ✅ ${msg}`); }
function fail(msg) { console.log(`  ❌ ${msg}`); }
function info(msg) { console.log(`  ℹ  ${msg}`); }

// ─── 1. Get sports ───────────────────────────────────────────
log('1. Fetch sports list');
const sports = await req('GET', '/api/sports');
if (!sports?.length) { fail('No sports found — run seed first'); process.exit(1); }
const tennis = sports.find(s => s.icon === 'tennis');
if (!tennis) { fail('Tennis sport not found'); process.exit(1); }
ok(`Found ${sports.length} sports. Tennis id: ${tennis.id} (min ${tennis.minPlayers}, max ${tennis.maxPlayers})`);

// ─── 2. Register 3 users ─────────────────────────────────────
log('2. Register 3 test users');
const users = [];
const PLAYERS = [
  { email: 'alice@test.dev', username: 'alice_test', name: 'Alice Test', password: 'Test1234!' },
  { email: 'bob@test.dev',   username: 'bob_test',   name: 'Bob Test',   password: 'Test1234!' },
  { email: 'carol@test.dev', username: 'carol_test', name: 'Carol Test', password: 'Test1234!' },
];

for (const p of PLAYERS) {
  // Try login first (user might already exist)
  let data = await req('POST', '/api/auth/login', { email: p.email, password: p.password });
  if (!data) {
    data = await req('POST', '/api/auth/register', p);
  }
  if (!data?.accessToken) { fail(`Could not auth ${p.name}`); process.exit(1); }
  users.push({ ...p, token: data.accessToken, id: data.user.id });
  ok(`${p.name} → id: ${data.user.id}`);
}

// ─── 3. Add Tennis sport to each user ────────────────────────
log('3. Add Tennis to each user\'s sport profile');
for (const u of users) {
  const res = await req('PUT', '/api/users/me/sports', {
    sports: [{ sportId: tennis.id, skillLevel: 'INTERMEDIATE' }]
  }, u.token);
  if (res !== null) ok(`${u.name} → Tennis INTERMEDIATE added`);
}

// ─── 4. Set location for each user (Bucharest area) ──────────
log('4. Set Bucharest location for each user');
const locations = [
  { latitude: 44.4268, longitude: 26.1025 },
  { latitude: 44.4310, longitude: 26.1080 },
  { latitude: 44.4230, longitude: 26.0970 },
];
for (let i = 0; i < users.length; i++) {
  const res = await req('PUT', '/api/users/me', locations[i], users[i].token);
  if (res !== null) ok(`${users[i].name} → location set`);
}

// ─── 5. Set YES availability for today ───────────────────────
log('5. Set availability = YES for all users');
for (const u of users) {
  const res = await req('POST', '/api/availability/today', { status: 'YES' }, u.token);
  if (res) ok(`${u.name} → YES today`);
}

// ─── 6. Verify availability ──────────────────────────────────
log('6. Verify today\'s availability');
for (const u of users) {
  const avail = await req('GET', '/api/availability/today', null, u.token);
  info(`${u.name}: status = ${avail?.status}`);
}

// ─── 7. Trigger matching engine ──────────────────────────────
log('7. Trigger matching engine');
const trigger = await req('POST', '/api/matches/trigger', null, users[0].token);
if (!trigger) { fail('Trigger failed'); process.exit(1); }
ok(`Matching cycle ran: ${trigger.message}`);

// Wait a moment for async operations
await new Promise(r => setTimeout(r, 1000));

// ─── 8. Check active match for each user ─────────────────────
log('8. Check active match for each user');
const matchIds = [];
for (const u of users) {
  const match = await req('GET', '/api/matches/active', null, u.token);
  if (match?.id) {
    ok(`${u.name} → match ${match.id} (sport: ${match.sport?.name}, status: ${match.status})`);
    matchIds.push(match.id);
  } else {
    info(`${u.name} → no active match`);
  }
}

if (matchIds.length === 0) {
  fail('No matches created! Check: both users have Tennis + YES today + same date format');
  process.exit(1);
}

const matchId = matchIds[0];
ok(`Match created: ${matchId}`);

// ─── 9. Get match members ─────────────────────────────────────
log('9. Get match members');
const members = await req('GET', `/api/groups/${matchId}/members`, null, users[0].token);
if (members) {
  ok(`${members.length} members in match:`);
  members.forEach(m => info(`  • ${m.user?.name} (${m.confirmStatus}, role: ${m.role})`));
}

// ─── 10. All users confirm ────────────────────────────────────
log('10. All users confirm participation');
for (const u of users) {
  const myMatch = await req('GET', '/api/matches/active', null, u.token);
  if (!myMatch?.id) { info(`${u.name} skipped (no active match)`); continue; }
  const res = await req('POST', `/api/matches/${myMatch.id}/confirm`, null, u.token);
  if (res) ok(`${u.name} → confirmed`);
}

// Wait for auto-confirm to process
await new Promise(r => setTimeout(r, 500));

// ─── 11. Check match status after confirmation ────────────────
log('11. Match status after confirmation');
const updatedMatch = await req('GET', `/api/matches/${matchId}`, null, users[0].token);
if (updatedMatch) {
  info(`Status: ${updatedMatch.status}`);
  const captain = updatedMatch.members?.find(m => m.role === 'CAPTAIN');
  if (captain) {
    ok(`Captain assigned: ${captain.user?.name}`);
  } else {
    info('Captain not yet assigned (may need all to confirm)');
  }
}

// ─── 12. Check notifications ──────────────────────────────────
log('12. Check notifications');
for (const u of users.slice(0, 2)) {
  const notifs = await req('GET', '/api/notifications', null, u.token);
  if (notifs?.length) {
    ok(`${u.name} has ${notifs.length} notification(s):`);
    notifs.slice(0, 3).forEach(n => info(`  • [${n.type}] ${n.title}`));
  } else {
    info(`${u.name} has no notifications yet`);
  }
}

// ─── 13. Send a chat message ──────────────────────────────────
log('13. Send chat message via REST');
const msg = await req('POST', `/api/groups/${matchId}/chat`, { content: 'Hey team, ready to play!' }, users[0].token);
if (msg?.id) {
  ok(`Message sent: "${msg.content}" by ${msg.user?.name}`);
} else {
  info('Chat message failed (match may not be CONFIRMED yet)');
}

// ─── 14. Get chat messages ────────────────────────────────────
log('14. Fetch chat messages');
const chatData = await req('GET', `/api/groups/${matchId}/chat`, null, users[0].token);
if (chatData?.messages?.length) {
  ok(`${chatData.messages.length} message(s) in chat:`);
  chatData.messages.slice(0, 3).forEach(m => info(`  [${m.type}] ${m.user?.name || 'System'}: ${m.content}`));
} else {
  info('Chat empty or not accessible yet');
}

// ─── 15. Create a poll ────────────────────────────────────────
log('15. Create a poll');
const poll = await req('POST', `/api/groups/${matchId}/polls`, {
  type: 'VENUE',
  question: 'Where should we play?',
  options: ['Herastrau Park', 'Tineretului Park', 'Floreasca'],
}, users[0].token);
if (poll?.id) {
  ok(`Poll created: "${poll.question}" with ${poll.options?.length} options`);
} else {
  info('Poll creation failed (need to be a member)');
}

// ─── 16. Vote on poll ─────────────────────────────────────────
if (poll?.id) {
  log('16. All users vote on the poll');
  for (let i = 0; i < users.length; i++) {
    const myMatch = await req('GET', '/api/matches/active', null, users[i].token);
    if (!myMatch?.id) continue;
    const optionIndex = i % poll.options.length;
    const res = await req('POST', `/api/groups/${myMatch.id}/polls/${poll.id}/vote`, { optionIndex }, users[i].token);
    if (res !== null) ok(`${users[i].name} → voted for option ${optionIndex} (${poll.options[optionIndex]})`);
  }

  // Check poll results
  const polls = await req('GET', `/api/groups/${matchId}/polls`, null, users[0].token);
  if (polls?.length) {
    const p = polls[0];
    ok(`Poll results for "${p.question}":`);
    p.options.forEach((opt, i) => info(`  ${opt}: ${p.votes[i]} vote(s)`));
    if (p.resolved) ok(`Poll resolved! Winner: option ${p.winnerId} (${p.options[parseInt(p.winnerId)]})`);
  }
}

// ─── 17. Check stats ──────────────────────────────────────────
log('17. User stats');
const stats = await req('GET', '/api/users/me/stats', null, users[0].token);
if (stats) {
  info(`${users[0].name}: matchesPlayed=${stats.matchesPlayed}, streak=${stats.currentStreak}`);
}

// ─── Summary ──────────────────────────────────────────────────
console.log(`\n${'═'.repeat(60)}`);
console.log('TEST COMPLETE');
console.log(`${'═'.repeat(60)}`);
console.log(`Users registered:    ${users.length}`);
console.log(`Matches created:     ${[...new Set(matchIds)].length}`);
console.log(`Match ID:            ${matchId}`);
console.log(`Match status:        ${updatedMatch?.status || 'FORMING'}`);
console.log(`${'═'.repeat(60)}\n`);
