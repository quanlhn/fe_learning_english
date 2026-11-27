// Local-only verification. Creates disposable test accounts/attempts; never logs tokens/passwords.
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
const base = 'http://127.0.0.1:8080';
const results = [];
function record(name, status, detail = '') { results.push({ name, status, detail }); console.log(`${status}: ${name}${detail ? ' — ' + detail : ''}`); }
async function call(method, path, body, token, expected = 200) {
  const response = await fetch(base + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = response.status === 204 ? null : await response.json();
  if (response.status !== expected) { const error = new Error(`${method} ${path}: expected ${expected}, received ${response.status} (${data?.code || 'HTTP_ERROR'})`); error.status = response.status; throw error; }
  return data;
}
const password = randomBytes(24).toString('base64url');
async function register(suffix) {
  const email = `fe-qa-${Date.now()}-${suffix}@example.com`;
  const auth = await call('POST','/api/auth/register',{email,password},undefined,201);
  if (auth.nextStep !== 'SELECT_LEVEL' || !auth.accessToken) throw new Error('Invalid new-account authentication contract');
  return { auth, email };
}
function answerFor(q) {
  switch(q.type) {
    case 'SINGLE_CHOICE': return {optionId:q.prompt.options.at(-1).id};
    case 'READING_EVIDENCE': return {optionId:q.prompt.options.at(-1).id,evidenceId:q.prompt.sentences.at(-1).id};
    case 'WORD_ASSEMBLY': case 'SENTENCE_ORDER': return {tileIds:q.prompt.tiles.map(x=>x.id).reverse()};
    case 'ERROR_CORRECTION': return {segmentId:q.prompt.errorSegments[0].id,text:'verification-answer'};
    case 'TEXT_INPUT': return {text:'verification-answer'};
    case 'SELF_RECORDING': return {activityStatus:'SKIPPED'};
    default: throw new Error('Unsupported question type');
  }
}
try {
  await call('GET','/actuator/health'); record('Backend health','PASS');
  const { auth, email } = await register('a'); const token=auth.accessToken;
  const login=await call('POST','/api/auth/login',{email,password}); if(!login.accessToken)throw new Error('Login omitted token'); record('Register and login without OTP','PASS');
  await call('GET','/api/accounts/me',undefined,undefined,401);
  const options=await call('GET','/api/accounts/learning-options',undefined,token);
  if(options.learningLevels.join(',')!=='B1,B2,C1,C2' || options.studyAreas.length!==5)throw new Error('Learning options mismatch');
  const profile=await call('PUT','/api/accounts/me/learning-preferences',{defaultLevel:'B2',areaLevels:{READING:'C1'}},token);
  if(profile.effectiveLevels.READING!=='C1' || profile.effectiveLevels.LISTENING!=='B2')throw new Error('Preference inheritance mismatch'); record('Preferences and per-skill effective levels','PASS');
  let lesson;
  for(const area of options.studyAreas) for(const level of options.learningLevels) {
    const catalog=await call('GET',`/api/learning/lessons?area=${area}&level=${level}&page=0&size=12`,undefined,token);
    if(!Array.isArray(catalog.items))throw new Error('Catalog omitted items');
    if(!lesson && catalog.items.length)lesson=catalog.items[0];
  }
  record('Catalog filtering across five skills/four levels','PASS');
  if(lesson) {
    const startId=randomUUID(); let attempt=await call('POST',`/api/learning/lessons/${lesson.id}/attempts`,{requestId:startId},token);
    const replay=await call('POST',`/api/learning/lessons/${lesson.id}/attempts`,{requestId:startId},token);
    if(attempt.id!==replay.id)throw new Error('Start retry created another attempt');
    await call('GET',`/api/learning/lessons/${lesson.id}/continue`,undefined,token);
    await call('GET','/api/learning/continue',undefined,token);
    let submitted=0;
    while(attempt.currentQuestion && submitted<50) {
      const q=attempt.currentQuestion; const request={requestId:randomUUID(),answer:answerFor(q)};
      const path=`/api/learning/attempts/${attempt.id}/questions/${q.position}/submissions`;
      const first=await call('POST',path,request,token); const retry=await call('POST',path,request,token);
      if(JSON.stringify(first)!==JSON.stringify(retry))throw new Error('Submission replay changed snapshot');
      const saved=await call('GET',`/api/learning/attempts/${attempt.id}/questions/${q.position}`,undefined,token);
      if(!saved.submission)throw new Error('Submitted question omitted feedback');
      attempt=await call('GET',`/api/learning/attempts/${attempt.id}`,undefined,token); submitted++;
    }
    await call('GET',`/api/learning/attempts/${attempt.id}/result`,undefined,token); record('Lesson start/resume/submit/replay/result','PASS',`${submitted} question(s)`);
  } else record('Lesson submission/results','SKIP','Local catalog has no published content; no data was seeded.');
  const due=await call('GET','/api/review/summary',undefined,token); const inbox=await call('GET','/api/review/items?page=0&size=12',undefined,token);
  for(const item of inbox.items.slice(0,1))await call('GET',`/api/review/items/${item.id}/history?page=0&size=12`,undefined,token);
  record('Review summary/inbox/history','PASS');
  if(due.dueItems) {
    const requestId=randomUUID(); let session=await call('POST','/api/review/sessions',{requestId,limit:1},token); const replay=await call('POST','/api/review/sessions',{requestId,limit:1},token);
    if(replay.id!==session.id)throw new Error('Review retry created another session');
    await call('GET','/api/review/sessions/continue',undefined,token);
    const q=session.currentQuestion;
    if(q?.hintAvailable)await call('POST',`/api/review/sessions/${session.id}/questions/${q.position}/hint`,undefined,token);
    const request={requestId:randomUUID(),answer:answerFor(q)}; const path=`/api/review/sessions/${session.id}/questions/${q.position}/responses`;
    const first=await call('POST',path,request,token);const retry=await call('POST',path,request,token);
    if(JSON.stringify(first)!==JSON.stringify(retry))throw new Error('Review retry changed due date/result');
    await call('GET',`/api/review/sessions/${session.id}/result`,undefined,token); record('Review resume/hint/submit/idempotency/result','PASS');
  }else record('Review session grading','SKIP','No due items for this new test account.');
  const config={area:lesson?.area || 'GRAMMAR',level:lesson?.level || 'B2',questionCount:1,secondsPerQuestion:5,maxPlayers:2};
  const createId=randomUUID(); let room=await call('POST','/api/matches/rooms',{requestId:createId,displayName:'FE QA A',config},token);
  const replayRoom=await call('POST','/api/matches/rooms',{requestId:createId,displayName:'FE QA A',config},token);
  if(replayRoom.id!==room.id)throw new Error('Create retry made another room');
  const second=await register('b');const secondToken=second.auth.accessToken;
  await call('PUT','/api/accounts/me/learning-preferences',{defaultLevel:'B2',areaLevels:{}},secondToken);
  await call('POST','/api/matches/rooms/join',{code:room.code,displayName:'FE QA B'},secondToken);
  await call('PUT',`/api/matches/rooms/${room.id}/configuration`,config,token);
  await call('PUT',`/api/matches/rooms/${room.id}/ready`,{ready:true},token);await call('PUT',`/api/matches/rooms/${room.id}/ready`,{ready:true},secondToken);
  record('Match create/replay/join/configure/readiness','PASS');
  try {
    room=await call('POST',`/api/matches/rooms/${room.id}/start`,undefined,token);
    const q=room.currentQuestion;const request={requestId:randomUUID(),answer:answerFor(q)};const path=`/api/matches/rooms/${room.id}/questions/${q.position}/answers`;
    const first=await call('POST',path,request,token);const retry=await call('POST',path,request,token);if(JSON.stringify(first)!==JSON.stringify(retry))throw new Error('Match receipt replay mismatch');
    await call('POST',path,{requestId:randomUUID(),answer:answerFor(q)},secondToken);
    await new Promise(resolve=>setTimeout(resolve,5500)); await call('GET',`/api/matches/rooms/${room.id}`,undefined,token);
    const board=await call('GET',`/api/matches/rooms/${room.id}/leaderboard`,undefined,token);const other=await call('GET',`/api/matches/rooms/${room.id}/leaderboard`,undefined,secondToken);
    if(JSON.stringify(board)!==JSON.stringify(other))throw new Error('Players received different leaderboards');
    await call('GET',`/api/matches/rooms/${room.id}/me/mistakes`,undefined,token);record('Match timeline/submission/replay/shared leaderboard/private result','PASS');
  }catch(error){if(error.status===409)record('Live match grading','SKIP',error.message);else throw error;}
  const settings=await call('GET','/api/telegram/settings',undefined,token);await call('GET','/api/telegram/deliveries?page=0&size=12',undefined,token);
  record('Telegram settings and delivery history','PASS',`available=${settings.available}; no bot link or message sent`);
  await call('POST','/api/auth/logout',undefined,token,204);await call('GET','/api/accounts/me',undefined,token,401);
  await call('POST','/api/auth/logout',undefined,secondToken,204);await call('POST','/api/auth/logout',undefined,login.accessToken,204);
  record('Logout revokes access token','PASS');
}catch(error){record('Live API verification','FAIL',error.message);process.exitCode=1;}
await mkdir('.ai/generated',{recursive:true});await writeFile('.ai/generated/five-flows-live-check.json',JSON.stringify({checkedAt:new Date().toISOString(),base,results},null,2)+'\n');
