var assert=require('assert'),I=require('../utils/interview')
var now=1000000000,day=86400000,cards=[
{id:'a',course:'arrays'},{id:'b',course:'arrays'},{id:'c',course:'arrays'},{id:'d',course:'exceptions'}]
var state={records:{a:{grade:2,reviewedAt:now-day,dueAt:now+day,attempts:1},b:{grade:0,reviewedAt:1,dueAt:now-day,attempts:1}},sessions:{}}
I.open(cards,state,'arrays',now)
assert.deepStrictEqual(state.sessions.arrays.ids,['b','c'],'due first, new next, no premature repeat')
assert.strictEqual(I.rate(cards,state,'b',2,now),false,'cannot grade before revealing')
I.draft(cards,state,'b','vector<int> result;')
I.reveal(cards,state,'b')
assert.ok(I.rate(cards,state,'b',1,now));assert.strictEqual(state.records.b.dueAt,now+3*day)
assert.strictEqual(I.rate(cards,state,'b',2,now),false,'stale double click does not grade next question')
assert.strictEqual(state.records.b.attempts,2)
I.draft(cards,state,'c','array answer')
I.open(cards,state,'exceptions',now);I.draft(cards,state,'d','try / catch')
I.open(cards,state,'arrays',now)
assert.strictEqual(I.view(cards,state,now).draft,'array answer');assert.strictEqual(I.view(cards,state,now).card.id,'c')
var restored=JSON.parse(JSON.stringify(state));I.open(cards,restored,'arrays',now)
assert.strictEqual(I.view(cards,restored,now).draft,'array answer')
I.reveal(cards,restored,'c');I.rate(cards,restored,'c',2,now)
assert.ok(I.view(cards,restored,now).completed);assert.strictEqual(restored.records.c.dueAt,now+7*day)
I.open(cards,restored,'arrays',now,true);assert.ok(I.view(cards,restored,now).card)
I.open(cards,restored,'exceptions',now);I.reveal(cards,restored,'d');I.rate(cards,restored,'d',0,now)
assert.strictEqual(restored.records.d.dueAt,now+day)
I.open(cards,restored,'invalid',now);assert.strictEqual(restored.course,'')
var removed=cards.filter(function(c){return c.id!=='b'});I.open(removed,state,'arrays',now)
assert.ok(state.sessions.arrays.ids.indexOf('b')<0,'invalid stored IDs rebuild safely')
assert.strictEqual(I.summary(cards,restored.records,'exceptions',now+day).due,1)
var many=Array.from({length:12},function(_,i){return {id:'m'+i,course:'arrays'}}),s={};I.open(many,s,'',now);assert.strictEqual(s.sessions.all.ids.length,5)
console.log('PASS self-test: due order, no premature repeats, rating guards, intervals, drafts, chapter isolation, reload, obsolete IDs, 5-card cap')

I.open(cards,restored,'exceptions',now+day)
assert.strictEqual(I.view(cards,restored,now+day).completed,false,'completed session must reopen due cards on a later visit')
var bank=require('../data/interview-cards'),L=require('../utils/learning')
assert.strictEqual(bank.length,60)
assert.strictEqual(new Set(bank.map(q=>q.id)).size,60)
assert.strictEqual(new Set(bank.map(q=>q.prompt)).size,60)
assert.strictEqual(bank.filter(q=>q.kind==='手写').length,7)
assert.strictEqual(new Set(bank.filter(q=>q.kind==='口述').map(q=>q.sample)).size,53)
const exercises=require('../data/questions').QUESTIONS
L.COURSES.filter(function(c){return c.key}).forEach(function(c){assert.strictEqual(bank.filter(function(q){return q.course===c.key}).length,5)})
bank.forEach(function(q){
  assert.ok(q.title&&q.prompt&&q.points.length>=3&&q.pitfalls.length&&q.followUp)
  assert.ok(/^https:\/\//.test(q.reference.url))
  if(q.kind==='口述'){
    assert.ok(q.sample&&q.sample.length>=50,q.id)
    assert.ok(L.studyUnit(q.course,q.unit),q.id)
    assert.ok(L.select(exercises,{course:q.course,unit:q.unit}).length>=10)
  }
  if(q.kind==='手写')assert.ok(q.solution&&q.checks.length>=3&&q.starter)
})
console.log('PASS interview content structure: 60 unique cards, 12 chapters, prompts/rubrics/references/handwritten cases')

var round={}
I.open(bank,round,'',now)
function answer(grade) {
  var id=I.current(bank,round).id
  I.draft(bank,round,id,'answer '+id)
  I.reveal(bank,round,id)
  assert.ok(I.rate(bank,round,id,grade,now))
}
;[1,2,0,2,2].forEach(answer)
var report=I.view(bank,round,now)
assert.strictEqual(report.weakCount,2,'only weak answers should be offered for retry')
assert.deepStrictEqual(report.review.map(function(r){return r.grade}),[1,2,0,2,2])
I.open(bank,round,'arrays',now)
answer(2)
I.open(bank,round,'',now)
assert.strictEqual(I.view(bank,round,now).review[2].grade,0,'another chapter must not rewrite this round')
var prior=JSON.stringify(round.records)
assert.ok(I.retryWeak(bank,round))
assert.strictEqual(I.retryWeak(bank,round),false,'double taps cannot restart a live retry')
assert.strictEqual(JSON.stringify(round.records),prior,'starting a retry cannot reschedule cards')
assert.strictEqual(I.current(bank,round).id,'oral03','lowest grade first')
assert.strictEqual(I.view(bank,round,now).draft,'')
assert.strictEqual(I.view(bank,round,now).revealed,false)
I.reveal(bank,round,'oral03')
assert.strictEqual(I.view(bank,round,now).previousDraft,'answer oral03')
assert.ok(I.rate(bank,round,'oral03',2,now))
round=JSON.parse(JSON.stringify(round))
I.open(bank,round,'',now)
assert.strictEqual(I.current(bank,round).id,'oral01')
answer(2)
assert.strictEqual(I.view(bank,round,now).weakCount,0)
assert.strictEqual(I.retryWeak(bank,round),false)
assert.ok(bank.every(function(c){return c.followUpAnswer&&c.followUpAnswer!==c.followUp}),'every follow-up needs an answer')
console.log('PASS round recap, isolated ratings, weak-only retry, draft comparison and follow-up coverage')

var legacy={sessions:{arrays:{ids:['oral03','oral04'],idx:1,drafts:{oral03:'old draft'},revealed:{oral03:true}}},
  records:{oral03:{grade:0,dueAt:now+day,attempts:1}}}
I.open(bank,legacy,'arrays',now)
I.reveal(bank,legacy,'oral04')
I.rate(bank,legacy,'oral04',2,now)
assert.ok(I.retryWeak(bank,legacy))
assert.strictEqual(I.current(bank,legacy).id,'oral03')
I.reveal(bank,legacy,'oral03')
assert.strictEqual(I.view(bank,legacy,now).previousDraft,'old draft')

var saved={},page
global.wx={
  getStorageSync:function(key){return saved[key]&&JSON.parse(saved[key])},
  setStorageSync:function(key,value){saved[key]=JSON.stringify(value)}
}
global.Page=function(def){page=def}
require('../pages/interview/interview')
page.setData=function(data,done){Object.assign(this.data,data);if(done)done()}
page.onLoad({course:'arrays'})
page.inputDraft({detail:{value:'old answer'}})
page.reveal()
page.toggleFollowUp()
page.rate({currentTarget:{dataset:{id:'oral03',grade:1}}})
assert.strictEqual(page.data.showFollowUp,false)
page.reveal()
page.rate({currentTarget:{dataset:{id:'oral04',grade:2}}})
assert.strictEqual(page.data.total,5)
for(let i=2;i<5;i++){
  const id=page.data.card.id
  page.reveal()
  assert.ok(page.data.card.sample)
  page.rate({currentTarget:{dataset:{id,grade:2}}})
}
assert.strictEqual(page.data.weakCount,1)
page.retryWeak()
page.onLoad({})
assert.strictEqual(page.data.total,1)
assert.strictEqual(page.data.previousDraft,'')
page.reveal()
assert.strictEqual(page.data.previousDraft,'old answer')
console.log('PASS v2.8 migration and WeChat page events, persisted retry and hidden answers')
