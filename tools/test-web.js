var fs=require('fs'),vm=require('vm'),assert=require('assert')
var memory={}
function boot(hash,customize){
  var element={style:{},innerHTML:'',scrollTop:0,classList:{add:function(){},remove:function(){},contains:function(){return false}}}
  var ctx={confirm:()=>true,console:console,module:{exports:{}},location:{hash:hash||'',search:''},Date:Date,
    localStorage:{getItem:function(k){return memory[k]||null},setItem:function(k,v){memory[k]=v},removeItem:function(k){delete memory[k]}},
    document:{hidden:false,documentElement:{className:'still'},getElementById:function(){return element},addEventListener:function(){}},
    setTimeout:function(){},clearTimeout:function(){},setInterval:function(){},addEventListener:function(){},requestAnimationFrame:function(){}}
  ctx.window=ctx;vm.createContext(ctx)
  ctx.requests=[]
  ctx.document.createElement=function(){return {remove:function(){}}}
  ctx.document.head={appendChild:function(tag){
    ctx.requests.push(tag.src)
    vm.runInContext(fs.readFileSync(tag.src.split('?')[0],'utf8'),ctx)
    tag.onload()
  }}
  if(customize)customize(ctx)
  var html=fs.readFileSync('index.html','utf8'),re=/<script(?: src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g,m
  while((m=re.exec(html)))vm.runInContext(m[1]?fs.readFileSync(m[1].split('?')[0],'utf8'):m[2],ctx,{filename:m[1]||'inline'})
  ctx.screen=element
  return ctx
}
function themeTab(){
  const meta={},toggle={setAttribute:(key,value)=>toggle[key]=value}
  const tab=boot('',ctx=>{
    const original=ctx.document.getElementById
    ctx.document.documentElement.dataset={}
    ctx.document.getElementById=id=>id==='theme'?toggle:original(id)
    ctx.document.querySelector=selector=>selector==='meta[name="theme-color"]'?meta:null
  })
  return {tab,meta,toggle}
}
const light=themeTab()
assert.strictEqual(light.toggle['aria-pressed'],'false')
light.tab.changeTheme()
assert.strictEqual(light.toggle['aria-pressed'],'true')
const dark=themeTab()
assert.strictEqual(dark.tab.document.documentElement.dataset.theme,'dark')
assert.strictEqual(dark.meta.content,'#161b22')
dark.tab.changeTheme()
assert.strictEqual(themeTab().toggle['aria-pressed'],'false')
console.log('PASS theme switch, persistence and browser theme color')
memory={}
var b=boot()
assert.strictEqual(b.requests.length,0)
assert.ok(!b.quiz.QUESTIONS.some(q=>q.options),'homepage must not fetch question bodies')
assert.ok(b.WebStore,'browser must use real storage');assert.strictEqual(b.MOCK_ANS,0)
b.LEARN_FILTER={level:0,course:'arrays'};b.learnStart();var id=b.cur.list[0].id
b.startPractice('wrong');assert.strictEqual(b.cur.list[0].id,id);assert.strictEqual(b.state.mode,'study')
b.pick(b.cur.list[0].ans[0]);b.pick(b.cur.list[0].ans[0]);assert.strictEqual(b.WebStore.getStats().answered,1)
b.toggleFav();assert.ok(b.WebStore.isFav(id));b.next()
var restored=boot();assert.strictEqual(restored.cur.idx,1);assert.strictEqual(restored.cur.studyCourse,'arrays');assert.ok(restored.cur.answers[id].answered);assert.ok(restored.WebStore.isFav(id))
while(!restored.cur.completed)restored.next()
assert.strictEqual(restored.WebStore.getStats().answered,20);assert.strictEqual(restored.WebStore.getWrongIds().length,19)
assert.strictEqual(restored.webResult().correct,1);assert.strictEqual(restored.webResult().total,20)
assert.ok(restored.vResult().indexOf('5</span>')>=0);assert.strictEqual(restored.WebStore.getProgress(),null)
var last=boot();assert.ok(last.cur.completed);assert.strictEqual(last.webResult().correct,1)
last.practiceAgain();assert.strictEqual(last.cur.studyCourse,'arrays');assert.notStrictEqual(last.cur.list[0].id,id)
var imported={id:'web-test',cat:'syntax',level:1,type:'single',q:'测试导入',options:['甲','乙'],ans:[0],exp:'甲'}
last.PARSE_LIST=[imported];last.importWeb();assert.ok(last.quiz.getById('web-test'));assert.ok(boot().quiz.getById('web-test'))
last.PARSE_LIST=[imported];last.importWeb();assert.strictEqual(last.quiz.getExtra().length,1)
console.log('PASS web: real scoring, idempotent answers, favorites, refresh resume, skipped wrong items, results, chapter repeat, persistent import')

var choiceCount=last.WebStore.getStats().answered,choiceIds=last.cur.list.map(function(q){return q.id}).join(',')
last.openInterview('arrays');var oral=last.CppInterview.view(last.CppInterviewCards,last.ORAL_STATE,Date.now()),oralId=oral.card.id
assert.ok(!oral.revealed)
assert.ok(!last.vInterview().includes(oral.card.sample))
assert.ok(last.vSimpleHome().includes('500 口述 · 7 手写'))
assert.ok(last.vResult().includes('#interview/arrays'))
last.oralDraft(oralId,'my independent answer <tag>');last.oralReveal(oralId)
assert.ok(last.vInterview().indexOf('my independent answer &lt;tag&gt;')>=0)
var oralReload=boot();oralReload.openInterview('arrays')
assert.strictEqual(oralReload.CppInterview.view(oralReload.CppInterviewCards,oralReload.ORAL_STATE,Date.now()).draft,'my independent answer <tag>')
oralReload.oralRate(oralId,1);oralReload.oralRate(oralId,2)
assert.strictEqual(oralReload.ORAL_STATE.records[oralId].attempts,1)
assert.strictEqual(oralReload.WebStore.getStats().answered,choiceCount)
assert.strictEqual(oralReload.cur.list.map(function(q){return q.id}).join(','),choiceIds)
oralReload.openInterview('exceptions');assert.strictEqual(oralReload.CppInterview.view(oralReload.CppInterviewCards,oralReload.ORAL_STATE,Date.now()).card.course,'exceptions')
console.log('PASS web interview: chapter selection, hidden answer, escaped persisted draft, rating idempotence, separate choice scores and progress')
oralReload.openInterview('arrays')
assert.ok(!oralReload.vInterview().includes('查看追问解析'))
oralReload.oralReveal('oral04')
assert.ok(oralReload.vInterview().includes('查看追问解析'))
oralReload.oralRate('oral04',2)
for(let i=2;i<5;i++){
  const v=oralReload.CppInterview.view(oralReload.CppInterviewCards,oralReload.ORAL_STATE,Date.now())
  assert.strictEqual(v.total,5)
  assert.ok(!oralReload.vInterview().includes('口述示范'))
  oralReload.oralReveal(v.card.id)
  const html=oralReload.vInterview()
  assert.ok(html.includes(oralReload.esc(v.card.sample)))
  assert.ok(html.includes('#chapter/arrays/'+v.card.unit))
  assert.ok(html.includes('查看追问解析'))
  oralReload.oralRate(v.card.id,2)
}
assert.ok(oralReload.vInterview().includes('只重练薄弱题'))
assert.ok(oralReload.vInterview().includes('#chapter/arrays/matrix'))
oralReload.oralRetry()
var retry=boot()
retry.openInterview('arrays')
assert.ok(!retry.vInterview().includes('my independent answer'))
retry.oralReveal('oral03')
assert.ok(retry.vInterview().includes('my independent answer &lt;tag&gt;'))
retry.oralRate('oral03',2)
assert.ok(!retry.vInterview().includes('只重练薄弱题'))
assert.strictEqual(retry.WebStore.getStats().answered,choiceCount)
console.log('PASS web review: hidden follow-ups, retry after refresh, safe previous answer comparison')
// Inactive tabs must not restore a previous copy of another chapter or round.
const savedMemory=memory
memory={}
memory.web_cpp_quiz_progress_v1=JSON.stringify({list:['i01','i174'],idx:1,mode:'seq',answers:{
  i01:{answered:true,right:true,picked:[1]},i174:{answered:true,right:false,picked:[0]}
}})
const upgraded=boot('#session')
assert.strictEqual(upgraded.cur.answers.i01.picked[0],2)
assert.strictEqual(upgraded.cur.answers.i174.right,true)
assert.strictEqual(boot('#session').cur.answers.i01.picked[0],2,'migration must run once')
memory={}
memory.web_cpp_quiz_pref_v1=JSON.stringify({interviewPractice:{course:'arrays',
  sessions:{arrays:{ids:['oral03'],idx:0,drafts:{oral03:'旧版草稿'},revealed:{},grades:{},previous:{}}},
  records:{oral04:{attempts:1,grade:2,dueAt:Date.now()+86400000}}}})
const legacyTab=boot('#interview')
assert.strictEqual(legacyTab.ORAL_STATE.sessions.arrays.drafts.oral03,'旧版草稿')
legacyTab.oralDraft('oral03','新草稿')
assert.strictEqual(boot('#interview').ORAL_STATE.sessions.arrays.drafts.oral03,'新草稿')
assert.strictEqual(boot('#interview').ORAL_STATE.records.oral04.grade,2)
memory={}
const tabA=boot('#interview/arrays'),tabB=boot('#interview/exceptions')
tabA.oralDraft('oral03','数组草稿')
tabB.oralDraft('oral19','异常草稿')
assert.strictEqual(boot('#interview/arrays').ORAL_STATE.sessions.arrays.drafts.oral03,'数组草稿')
const stale=boot('#interview/arrays')
tabA.oralReveal('oral03');tabA.oralRate('oral03',1)
tabB.oralReveal('oral19');tabB.oralRate('oral19',2)
stale.oralDraft('oral03','过时输入')
const merged=boot('#interview/arrays').ORAL_STATE
assert.ok(memory.web_oral_round_arrays&&memory.web_oral_round_exceptions)
assert.ok(memory.web_oral_grade_oral03&&memory.web_oral_grade_oral19)
assert.strictEqual(merged.sessions.arrays.idx,1)
assert.strictEqual(merged.sessions.arrays.drafts.oral03,'数组草稿')
assert.strictEqual(merged.sessions.exceptions.drafts.oral19,'异常草稿')
assert.strictEqual(merged.records.oral03.grade,1)
assert.strictEqual(merged.records.oral19.grade,2)
const editor=boot('#interview/arrays')
tabA.oralDraft('oral04','先写入的代码')
editor.oralDraft('oral04','旧页面的内容')
assert.strictEqual(boot('#interview/arrays').ORAL_STATE.sessions.arrays.drafts.oral04,'先写入的代码')
memory=savedMemory
console.log('PASS multi-tab interview drafts, ratings and stale chapter conflict')
var shared=boot('#chapter/exceptions')
assert.strictEqual(shared.state.page,'learn')
assert.strictEqual(shared.LEARN_FILTER.course,'exceptions')
assert.strictEqual(shared.cur.studyCourse,'arrays','visiting a shared chapter cannot replace active practice')
assert.strictEqual(shared.shareTarget().url,'https://whtype.github.io/cpp-quiz/#chapter/exceptions')
assert.ok(shared.shareMarkup().includes('<svg'))
var savedRound=boot('#session')
assert.strictEqual(savedRound.state.page,'practice')
assert.strictEqual(savedRound.cur.studyCourse,'arrays')
assert.strictEqual(boot('#chapter/unknown').state.page,'home')
assert.strictEqual(boot('#interview/strings').ORAL_STATE.course,'strings')
assert.strictEqual(boot('#fav').state.tab,'fav')
assert.strictEqual(boot('#wrong').shareTarget().url,'https://whtype.github.io/cpp-quiz/')
console.log('PASS website: public links, QR generation, legacy lists, resume and private record isolation')
var basic=boot('#chapter/arrays')
basic.learnChoose('level',1);basic.learnStart()
basic.jumpTo(3)
var backToChapter=boot('#chapter/arrays')
assert.strictEqual(backToChapter.LEARN_FILTER.level,1,'back to active chapter must keep the selected level')
assert.ok(backToChapter.canContinueStudy())
backToChapter.learnStart()
assert.strictEqual(backToChapter.cur.idx,3)
console.log('PASS returning to active chapter keeps level and question')
var passiveTab=boot('#chapter/exceptions')
backToChapter.jumpTo(5)
passiveTab.webSync()
assert.strictEqual(boot('#session').cur.idx,5,'closing a shared chapter in another tab must not rewind progress')

memory={}
var pickRound=boot('#chapter/arrays')
assert.deepStrictEqual(Array.from(pickRound.quiz.QUESTIONS,q=>q.id),require('../data/questions').QUESTIONS.map(q=>q.id))
pickRound.learnChoose('level',3)
pickRound.learnChoose('count',10)
pickRound.learnStart()
assert.strictEqual(pickRound.cur.list.length,10)
assert.ok(pickRound.cur.list.every(q=>q.level===3))
assert.ok(pickRound.vPractice().includes('已答 0'))
pickRound.jumpTo(3)
var ten=boot('#chapter/arrays')
assert.strictEqual(ten.LEARN_FILTER.count,10)
assert.strictEqual(ten.LEARN_FILTER.level,3)
assert.ok(ten.canContinueStudy())
ten.learnChoose('count',50)
assert.ok(!ten.canContinueStudy())
ten.learnStart()
assert.strictEqual(ten.cur.list.length,Math.min(50,ten.CppLearning.select(ten.quiz.QUESTIONS,ten.LEARN_FILTER).length))
var ext=boot('#chapter/systems')
assert.strictEqual(ext.LEARN_FILTER.course,'systems')
assert.ok(!ext.vLearn().includes('openInterview('))
var L=ten.CppLearning
assert.deepStrictEqual(Array.from(L.studyRound([{id:'a'},{id:'b'},{id:'c'}],2,{a:4,b:1}),q=>q.id),['c','b'])
console.log('PASS selectable challenge, round length/resume, website parity, extended topics and least-practiced rotation')

memory={}
var session=boot('#chapter/exceptions')
session.learnChoose('level',1)
session.learnChoose('count',10)
session.learnStart()
assert.ok(session.codeBlock('<tag> & "safe"').includes('&lt;tag&gt; &amp;'))
var first=session.cur.list[0]
assert.strictEqual(first.id,'lang001')
session.pick(first.ans[0])
assert.ok(session.vPractice().includes('答对了'))
session.jumpTo(9)
session.confirm=function(){return false}
session.advance()
assert.ok(!session.cur.completed)
session.confirm=function(){return true}
session.advance()
session.filterResults(true)
assert.ok(!session.vResult().includes(first.q))
session.toggleItem(1)
assert.ok(session.vResult().includes('未作答'))
session.startPractice('exam')
var examQuestion=session.cur.list[0]
examQuestion.ans.forEach(function(index){session.pick(index)})
if(examQuestion.type==='multi')session.submitMulti()
assert.ok(!session.vPractice().includes('答对了'))
assert.ok(!session.vPractice().includes('answer right'))
assert.ok(!session.vPractice().includes('正确答案'))
assert.strictEqual(session.WebStore.getStats().answered,10)
console.log('PASS code escaping, finish confirmation, wrong-only review and exam answer isolation')

async function lazyTests(){
  const settle=()=>new Promise(resolve=>setImmediate(resolve))
  memory={}
  const directory=boot('',ctx=>{
    const append=ctx.document.head.appendChild
    ctx.document.head.appendChild=tag=>{ctx.requests.push(tag.src);ctx.document.head.appendChild=append;tag.onerror()}
  })
  directory.loadDirectory()
  await settle()
  assert.ok(directory.screen.innerHTML.includes('重新加载'))
  directory.loadDirectory();directory.loadDirectory()
  await settle()
  assert.strictEqual(directory.requests.length,2)
  assert.strictEqual(directory.matches.length,3021)
  assert.ok(directory.subjectList().includes('全部题目<small>3021</small>'))
  assert.ok(directory.subjectList().includes('基础语法<small>250</small>'))
  assert.ok(!directory.quiz.QUESTIONS.some(q=>q.options))
  for(const q of require('../data/questions').QUESTIONS){
    const [kind,title]=directory.CHOICE_TITLES[q.id]
    assert.strictEqual(kind,q.type[0])
    assert.ok(title&&title.length<=110)
  }
  directory.setFilter('course','arrays');directory.setFilter('unit','matrix')
  assert.strictEqual(directory.matches.length,20)
  assert.ok(directory.subjectList().includes('数组<small>240</small>'))
  assert.ok(directory.filterActive())
  assert.ok(!directory.screen.innerHTML.includes('二维数组行列 · 读输出'))
  directory.setFilter('course','stl');directory.setFilter('term','std::vector')
  assert.ok(directory.matches.length>20)
  directory.starRow(0);directory.setFilter('status','fav')
  assert.strictEqual(directory.matches.length,1)
  directory.resetDirectory();directory.setFilter('kind','multi')
  assert.ok(directory.matches.every(r=>r.kind==='multi'))
  directory.resetDirectory()
  directory.setFilter('term','#1')
  assert.strictEqual(directory.matches.length,1)
  assert.strictEqual(directory.matches[0].q.id,'base001')
  directory.resetDirectory();directory.setFilter('course','basics')
  directory.setFilter('kind','single');directory.setFilter('level','1')
  directory.startDirectory()
  await settle()
  const before=Array.from(directory.cur.list,q=>q.id)
  assert.strictEqual(before.length,10)
  directory.toggleAuto(true)
  const timers=new Map()
  let n=0
  directory.setTimeout=(fn,ms)=>{if(ms===1800)timers.set(++n,fn);return n}
  directory.clearTimeout=id=>timers.delete(id)
  const answer=(tab,pass)=>{
    const q=tab.cur.list[tab.cur.idx]
    tab.pick(pass?q.ans[0]:(q.ans[0]+1)%q.options.length)
  }
  answer(directory,true)
  assert.strictEqual(timers.size,1)
  directory.toggleAuto(false)
  assert.strictEqual(timers.size,0)
  directory.toggleAuto(true);directory.next();answer(directory,true)
  const run=timers.get(n);timers.delete(n);run()
  assert.strictEqual(directory.cur.idx,2)
  answer(directory,false)
  assert.strictEqual(timers.size,0)
  directory.confirm=()=>false
  directory.mixRound()
  assert.strictEqual(directory.cur.idx,2,'cancel must preserve the running round')
  directory.jumpTo(9);answer(directory,true)
  assert.strictEqual(timers.size,0)
  directory.next()
  assert.strictEqual(directory.todayCount(),4)
  assert.strictEqual(directory.MOCK_WRONG.length,7)
  const notebook=boot('#wrong')
  await settle()
  const reviewIndex=notebook.MOCK_WRONG.indexOf(notebook.quiz.QUESTIONS.findIndex(q=>q.id===before[2]))
  notebook.toggleItem(reviewIndex)
  assert.ok(notebook.screen.innerHTML.includes('你的选择'))
  const results=boot('#result')
  await settle()
  results.practiceAgain()
  await settle()
  assert.ok(results.cur.list.every(q=>!before.includes(q.id)&&q.type==='single'&&q.level===1&&q.course==='basics'))
  directory.retryErrors()
  assert.strictEqual(directory.cur.list.length,7)
  while(!directory.cur.completed){answer(directory,true);directory.next()}
  assert.strictEqual(directory.MOCK_WRONG.length,0)
  assert.strictEqual(directory.todayCount(),11)
  assert.strictEqual(directory.cur.directory.filters.course,'basics')
  assert.ok(!directory.WebStore.getStats().records[before[2]].wrongPick)
  directory.wx.setStorageSync('choicesToday',{date:'yesterday',count:100})
  assert.strictEqual(directory.todayCount(),0)
  directory.PARSE_LIST=[{...imported,q:'<b>vector</b>'}]
  directory.importWeb();directory.showDirectory();directory.resetDirectory()
  directory.setFilter('term','web-test')
  assert.strictEqual(directory.matches.length,1)
  assert.ok(directory.screen.innerHTML.includes('&lt;b&gt;vector'))
  directory.resetDirectory();directory.setFilter('kind','multi');directory.fromRow(0)
  await settle()
  const multi=directory.cur.list[0]
  directory.pick(multi.ans[0]);directory.submitMulti()
  assert.ok(directory.vPractice().includes('漏选'))
  assert.strictEqual(timers.size,0)
  memory={}
  const many=boot()
  many.quiz.QUESTIONS.slice(0,18).forEach(q=>many.WebStore.record(q.id,false))
  many.WebStore.record(many.quiz.QUESTIONS[17].id,false)
  const paged=boot('#wrong')
  await settle()
  assert.strictEqual(paged.pageQuestions().length,15)
  assert.strictEqual(paged.MOCK_WRONG[0],17)
  paged.reviewPage=1;paged.render()
  await settle()
  assert.strictEqual(paged.pageQuestions().length,3)
  paged.toggleItem(15);paged.removeReview(15)
  assert.strictEqual(paged.state.openIdx,-1)
  assert.strictEqual(paged.pageQuestions().length,2)
  console.log('PASS choice directory, retry, filters, favorites, next group, auto-advance, day roll-over and error-only replay')
  memory={}
  const bank=require('../data/interview-cards')
  for(const course of new Set(bank.map(q=>q.course))){
    memory={}
    const tab=boot('#interview/'+course)
    assert.ok(tab.CppInterviewCards.slice(60).every(q=>!q.prompt))
    for(let i=0;i<5;i++){
      const id=tab.CppInterview.current(tab.CppInterviewCards,tab.ORAL_STATE).id
      tab.oralReveal(id);tab.oralRate(id,2)
    }
    assert.strictEqual(tab.requests.length,0)
    tab.openInterview(course,true)
    await settle()
    assert.strictEqual(tab.requests.length,1)
    assert.ok(tab.requests[0].startsWith('data/interview/'+course+'.js?'))
    const q=tab.CppInterview.current(tab.CppInterviewCards,tab.ORAL_STATE)
    assert.ok(tab.screen.innerHTML.includes(tab.esc(q.prompt)))
    assert.ok(!tab.screen.innerHTML.includes(tab.esc(q.deepAnswer)))
    const actual=tab.CppInterviewCards.filter(c=>c.course===course)
    assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)),bank.filter(c=>c.course===course))
    tab.oralDraft(q.id,'a < b')
    tab.oralReveal(q.id)
    const html=tab.screen.innerHTML
    assert.ok(html.includes(tab.esc(q.followUpAnswer))&&html.includes(tab.esc(q.deepAnswer)))
    assert.ok(html.includes('追问 2 / 2')&&html.includes('查看第二问解析'))
    assert.strictEqual(tab.requests.length,1)
    let reload=boot('#interview/'+course)
    await settle()
    assert.ok(reload.screen.innerHTML.includes('a &lt; b'))
    assert.ok(reload.screen.innerHTML.includes(reload.esc(q.deepAnswer)))
    assert.strictEqual(reload.WebStore.getStats().answered,0)
  }
  const failed=boot('#interview/concurrency',ctx=>{
    const append=ctx.document.head.appendChild
    ctx.document.head.appendChild=tag=>{ctx.document.head.appendChild=append;tag.onerror()}
  })
  await settle()
  assert.ok(failed.screen.innerHTML.includes('重新加载'))
  failed.render()
  await settle()
  assert.ok(failed.screen.innerHTML.includes('查看第二问解析'))
  console.log('PASS 12 interview chapters, deferred data, two follow-ups, reload, network retry')
  memory={}
  const mixed=boot()
  const records=mixed.ORAL_STATE.records={}
  bank.slice(0,60).forEach(q=>{records[q.id]={grade:2,dueAt:Date.now()+86400000}})
  mixed.openInterview('',true)
  mixed.render()
  await settle()
  assert.strictEqual(mixed.requests.length,5,'mixed round should deduplicate pending chapters')
  for(const id of mixed.ORAL_STATE.sessions.all.ids){
    const q=bank.find(c=>c.id===id)
    assert.ok(mixed.screen.innerHTML.includes(mixed.esc(q.prompt)))
    mixed.oralReveal(id);mixed.oralRate(id,1)
  }
  assert.ok(mixed.screen.innerHTML.includes('只重练薄弱题'))
  const resume=boot('#interview')
  await settle()
  assert.ok(resume.screen.innerHTML.includes(resume.esc(bank[60].prompt)))
  memory={}
  let beginner=boot()
  beginner.startToday()
  await settle()
  assert.strictEqual(beginner.cur.list[0].id,'base001')
  assert.ok(beginner.cur.list.every(q=>q.level===1 && q.course==='basics'))
  assert.strictEqual(beginner.requests.length,1)
  assert.ok(new Set(beginner.cur.list.map(q=>beginner.CppLearning.unitOf(q.id,'basics'))).size>=2)
  memory={}
  let unitTab=boot('#chapter/basics')
  assert.ok(unitTab.vLearn().includes('全部知识点 · 250 题'))
  unitTab.learnUnit('io')
  assert.ok(unitTab.vLearn().includes('共 20 题'))
  assert.strictEqual(unitTab.requests.length,0)
  unitTab.learnChoose('count',10)
  unitTab.learnStart()
  await settle()
  assert.ok(unitTab.cur.list.every(q=>/^base1[67]\d$/.test(q.id)))
  assert.strictEqual(unitTab.requests.length,1)
  unitTab.pick(unitTab.cur.list[0].ans[0])
  unitTab.next()
  unitTab=boot('#chapter/basics')
  assert.strictEqual(unitTab.LEARN_FILTER.unit,'io')
  assert.ok(unitTab.canContinueStudy())
  assert.strictEqual(unitTab.shareTarget().url,'https://whtype.github.io/cpp-quiz/#chapter/basics/io')
  unitTab=boot('#chapter/basics/loops')
  assert.strictEqual(unitTab.LEARN_FILTER.unit,'loops')
  assert.strictEqual(unitTab.routeName(),'chapter/basics/loops')
  assert.strictEqual(unitTab.cur.studyUnit,'io')
  assert.ok(!unitTab.canContinueStudy())
  unitTab.learnStart()
  await settle()
  assert.strictEqual(unitTab.cur.list[0].id,'base101')
  unitTab.backToSetup()
  assert.strictEqual(unitTab.LEARN_FILTER.unit,'loops')
  unitTab.learnCourse('arrays')
  assert.strictEqual(unitTab.LEARN_FILTER.unit,'')
  assert.ok(unitTab.vLearn().includes('二维数组行列 · 20 题'))
  assert.ok(!unitTab.vLearn().includes('循环与跳转'))
  unitTab.learnCourse('systems')
  assert.ok(!unitTab.vLearn().includes('unit-picker'))
  for(const c of unitTab.CppLearning.COURSES.slice(2)){
    memory={}
    const unit=unitTab.CppLearning.units(c.key)[0][0]
    const route='#chapter/'+c.key+'/'+unit
    let chapter=boot(route)
    assert.strictEqual(chapter.requests.length,0)
    assert.ok(chapter.shareTarget().url.endsWith(route))
    chapter.learnStart()
    await settle()
    assert.strictEqual(chapter.cur.list.length,20)
    assert.strictEqual(chapter.requests.length,1)
    assert.ok(chapter.cur.list.every(q=>q.course===c.key && q.options))
    const idx=chapter.cur.list.findIndex(q=>q.type==='multi')
    if(idx>=0){
      chapter.jumpTo(idx)
      const choice=chapter.cur.list[idx]
      choice.ans.forEach(i=>chapter.pick(i))
      chapter.submitMulti()
      assert.ok(chapter.cur.answers[choice.id].right)
      chapter=boot('#session')
      await settle()
      assert.strictEqual(chapter.cur.studyUnit,unit)
      assert.strictEqual(chapter.cur.idx,idx)
      assert.ok(chapter.cur.answers[choice.id].right)
    }
  }
  console.log('PASS 11 chapter links, unit isolation, single shard per unit, multiple choice and progress')
  console.log('PASS first visit, basic topic filter, counts, lazy loading and resume')
  memory={}
  let ctx=boot('#chapter/trace')
  assert.strictEqual(ctx.requests.length,0)
  ctx.learnStart()
  await settle()
  assert.strictEqual(ctx.requests.length,1)
  assert.ok(ctx.requests[0].includes('trace.js'))
  assert.ok(ctx.screen.innerHTML.includes('零件按每盒'))
  ctx.pick(0)
  ctx=boot('#session')
  await settle()
  assert.strictEqual(ctx.requests.length,0,'same-version session uses cached question data')
  assert.ok(ctx.screen.innerHTML.includes('答对了'))
  ctx=boot('#coding/arrays')
  await settle()
  assert.ok(ctx.screen.innerHTML.includes('把空位移到末尾'))
  assert.ok(!ctx.screen.innerHTML.includes('while (w'))
  assert.strictEqual(ctx.shareTarget().url,'https://whtype.github.io/cpp-quiz/#coding/arrays')
  assert.ok(ctx.labFile(ctx.currentLab(),false,'// my answer').includes('// my answer'))
  memory={}
  let deferred=[]
  ctx=boot('#chapter/arrays',c=>{c.document.head.appendChild=t=>deferred.push(t)})
  ctx.learnStart()
  assert.ok(ctx.state.loading)
  ctx.go('home')
  deferred.forEach(t=>t.onerror())
  await settle()
  assert.strictEqual(ctx.state.page,'home')
  assert.ok(!ctx.screen.innerHTML.includes('重新加载'))
  ctx.startToday()
  deferred.filter(t=>t.onerror).forEach(t=>t.onerror())
  await settle()
  assert.ok(ctx.screen.innerHTML.includes('重新加载'))
  ctx=boot('#session')
  await settle()
  assert.ok(ctx.screen.innerHTML.includes('答题卡'))
  let local=require('../data/questions').QUESTIONS
  await ctx.QuizLoader.ensure(ctx.quiz.QUESTIONS)
  local.forEach(q=>{
    let hydrated=ctx.quiz.getById(q.id)
    assert.deepStrictEqual(Array.from(hydrated.options),q.options,q.id)
    assert.strictEqual(hydrated.level,q.level,q.id)
    assert.strictEqual(hydrated.course,q.course,q.id)
    assert.strictEqual(hydrated.code||'',q.code||'',q.id)
    assert.strictEqual(hydrated.q,q.q,q.id)
    assert.strictEqual(hydrated.exp,q.exp,q.id)
    assert.deepStrictEqual(Array.from(hydrated.ans),q.ans,q.id)
  })
  console.log('PASS lazy bank: no preload, per-round cache, late errors, retries, all 3021 bodies, labs')
  memory={}
  let urls=[]
  let cfg={url:'https://example.supabase.co',publishableKey:'sb_publishable_test'}
  function cloudTab(){
    let env={AbortController,setTimeout,clearTimeout,QUIZ_CLOUD:cfg,localStorage:ctx.localStorage,CppLearning:ctx.CppLearning}
    env.fetch=async url=>{
      urls.push(url)
      let remote=local.slice(0,1001).map(q=>({...q,revision:'r1'}))
      let query=new URL(url).searchParams
      let selected=query.get('id')
      if(selected){
        return {ok:true,json:async()=>selected.slice(4,-1).split(',').map(id=>({id,revision:'r1',payload:local.find(q=>q.id===id)}))}
      }
      let offset=Number(query.get('offset'))
      return {ok:true,json:async()=>remote.slice(offset,offset+500).map(({id,level,cat,course,revision})=>({id,level,cat,course,revision}))}
    }
    for(let file of ['site/catalog.js','site/loader.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),env)
    return env.QuizLoader
  }
  let cloud=cloudTab()
  await new Promise(resolve=>cloud.boot(resolve))
  assert.strictEqual(urls.length,3)
  await cloud.ensure(cloud.index.slice(0,20))
  assert.strictEqual(urls.length,4)
  assert.strictEqual(new URL(urls[3]).searchParams.get('id').slice(4,-1).split(',').length,20)
  assert.strictEqual(cloud.index.filter(q=>q.options).length,20)
  cloud=cloudTab()
  await new Promise(resolve=>cloud.boot(resolve))
  assert.strictEqual(cloud.ensure(cloud.index.slice(0,20)),null)
  console.log('PASS mock Supabase pagination, 20-ID request and revision cache')
}
async function profileTests(){
  memory={}
  const ctx=boot(),fields={}
  const field=id=>fields[id]||(fields[id]={querySelectorAll:()=>[],showModal(){this.open=true}})
  ctx.document.getElementById=field
  ctx.document.querySelector=id=>id==='.auto-running'?null:field(id)
  const submit={preventDefault(){}}
  ctx.openProfile()
  assert.ok(!field('profile-body').innerHTML.includes('email-login'))
  assert.strictEqual(ctx.requests.length,0)
  assert.strictEqual(ctx.profileSettings().goal,20)
  field('local-name').value='  林<C++> '
  field('local-goal').value='5'
  ctx.saveProfile(submit)
  ctx.todayCount(1)
  ctx.WebStore.toggleFav('base001')
  ctx.openProfile()
  assert.ok(field('profile-body').innerHTML.includes('收藏 ↗<b>1</b>'))
  assert.strictEqual(field('profile-label').textContent,'林<C++>')
  assert.ok(!field('profile-body').innerHTML.includes('林<C++>'))
  assert.strictEqual(boot().profileSettings().goal,5)
  const config={url:'https://test.supabase.co',publishableKey:'sb_publishable_example123456789'}
  assert.ok(ctx.configuredAccount(config))
  assert.ok(!ctx.configuredAccount({...config,publishableKey:'private'}))
  assert.ok(!ctx.configuredAccount({...config,url:'https://test.supabase.co/other'}))
  const member={id:'11111111-1111-1111-1111-111111111111',email:'user@example.test'}
  let reloads=0,listener,redirect,exchanged,otp,loggedIn=false
  ctx.location={href:'https://example.test/quiz/?code=example#home',origin:'https://example.test',pathname:'/quiz/',reload:()=>reloads++}
  ctx.URL=URL
  ctx.history={replaceState:(a,b,p)=>{redirect=p}}
  ctx.QuizAuthClient=class{
    constructor(options){assert.strictEqual(options.flowType,'pkce')}
    async exchangeCodeForSession(code){exchanged=code;loggedIn=true;return {error:null}}
    async getSession(){return {data:{session:loggedIn?{user:member}:null}}}
    async getUser(){return {data:{user:member}}}
    onAuthStateChange(fn){listener=fn}
    async signOut(opts){assert.strictEqual(opts.scope,'local');listener('SIGNED_OUT',null);return {}}
    async signInWithOtp(opts){otp=opts;return {error:{status:429}}}
  }
  await ctx.restoreAccount(config)
  assert.strictEqual(redirect,'/quiz/#home')
  assert.strictEqual(exchanged,'example')
  assert.strictEqual(ctx.todayCount(),0)
  assert.strictEqual(ctx.profileSettings().name,'')
  assert.ok(!ctx.WebStore.isFav('base001'))
  assert.notStrictEqual(ctx.choiceFilterKey(),'choiceFilters')
  ctx.wx.setStorageSync('profile',{name:'账号一',goal:30})
  ctx.openProfile()
  await ctx.leaveAccount()
  assert.strictEqual(reloads,1)
  assert.strictEqual(ctx.profileSettings().name,'账号一','before reload pagehide must use the old namespace')
  ctx.selectAccount({id:'22222222-2222-2222-2222-222222222222'})
  assert.strictEqual(ctx.profileSettings().goal,20)
  ctx.selectAccount(null)
  assert.strictEqual(ctx.todayCount(),1)
  assert.strictEqual(ctx.profileSettings().name,'林<C++>')
  assert.strictEqual(ctx.choiceFilterKey(),'choiceFilters')
  assert.ok(ctx.WebStore.isFav('base001'))
  ctx.openProfile()
  field('login-email').value=member.email
  await ctx.requestLogin(submit)
  assert.strictEqual(otp.options.emailRedirectTo,'https://example.test/quiz/')
  assert.ok(field('profile-notice').textContent.includes('频繁'))
  assert.ok(!ctx.accountBusy)
  console.log('PASS guest profile, favorites, account isolation, login callback, throttling and logout')
}
async function transferTests(){
  memory={}
  let source=boot(),id=source.QuizLoader.index[0].id
  source.wx.setStorageSync('profile',{name:'访客<C++>',goal:10})
  source.WebStore.record(id,false,[1])
  source.WebStore.toggleFav(id)
  source.WebStore.record('personal-question',true,[1])
  source.wx.setStorageSync('oral_course','private-draft')
  source.WebStore.saveProgress({mode:'directory',cat:'',course:'',unit:'',level:0,count:10,
    directory:{filters:{term:'private-query',course:'arrays'}},startedAt:Date.now(),list:[id],idx:0,
    answers:{[id]:{picked:[1],answered:true,right:false,recorded:true}}})
  source.todayCount(1)
  const save=source.QuizTransfer.snapshot('web_'),text=JSON.stringify(save)
  assert.ok(!/private-query|private-draft|personal-question/.test(text))
  assert.strictEqual(save.records.length,1)
  assert.strictEqual(save.round.directory.filters.course,'arrays')
  memory={}
  const dest=boot()
  let reloads=0
  dest.location.reload=()=>reloads++
  dest.history={replaceState(){}}
  dest.removeEventListener=()=>{}
  dest.WebStore.record('other-local',true,[0])
  dest.WebStore.toggleFav('other-local')
  const old=JSON.stringify(memory)
  for(const invalid of [{}, {...save,fav:['unknown']},{...save,records:[save.records[0],save.records[0]]},
    {...save,round:{...save.round,idx:999}}, {...save,wrong:['not-a-question']},{...save,goal:999}]){
    assert.throws(()=>dest.QuizTransfer.restore(invalid))
    assert.strictEqual(JSON.stringify(memory),old)
  }
  dest.QuizTransfer.restore(JSON.parse(text))
  assert.strictEqual(reloads,1)
  const moved=boot('#session')
  assert.strictEqual(moved.profileSettings().name,'访客<C++>')
  assert.strictEqual(moved.WebStore.getStats().answered,2,'no repeat scoring')
  assert.ok(moved.WebStore.isFav('other-local')&&moved.WebStore.isFav(id))
  assert.strictEqual(moved.WebStore.getWrongIds()[0],id)
  assert.strictEqual(moved.todayCount(),1)
  dest.QuizTransfer.undo()
  assert.strictEqual(dest.WebStore.getStats().answered,1)
  assert.strictEqual(dest.profileSettings().name,'')
  assert.ok(!dest.WebStore.isFav(id))
  const write=dest.localStorage.setItem
  let once=true
  dest.localStorage.setItem=(k,v)=>{
    if(k==='web_profile'&&once){once=false;throw Error('quota')}
    write(k,v)
  }
  assert.throws(()=>dest.QuizTransfer.restore(save),/存储空间/)
  assert.strictEqual(dest.WebStore.getStats().answered,1)
  assert.strictEqual(dest.WebStore.getProgress(),null)
  const uid='11111111-1111-1111-1111-111111111111'
  dest.puter={auth:{isSignedIn:()=>true,getUser:async()=>({uuid:uid,username:'tester'}),signOut:async()=>{}},
    kv:{set:async(k,v,opts)=>{assert.ok(opts.disableSharing&&opts.onlyIfAbsent);stored.push([k,v]);return true}}}
  const stored=[]
  dest.localStorage.setItem('cpp-quiz-puter-v1',uid)
  await dest.QuizCloud.resume({expired:true})
  assert.strictEqual(dest.webPrefix,'web_')
  await dest.QuizCloud.resume({expired:false})
  assert.strictEqual(dest.webPrefix,'web_puter_'+uid+'_')
  assert.strictEqual(dest.WebStore.getStats().answered,0)
  assert.strictEqual(stored.length,0)
  dest.document.getElementById=()=>({replaceChildren(){}})
  dest.crypto=require('crypto');dest.Blob=Blob
  await dest.QuizCloud.upload(()=>{})
  await dest.QuizCloud.upload(()=>{})
  assert.strictEqual(stored.length,2)
  assert.notStrictEqual(stored[0][0],stored[1][0])
  assert.ok(!stored[0][1].includes(uid))
  dest.localStorage.removeItem('cpp-quiz-puter-v1')
  await assert.rejects(dest.QuizCloud.upload(()=>{}),/账号已变化/)
  assert.strictEqual(stored.length,2)
  await dest.QuizCloud.signOut()
  assert.strictEqual(dest.QuizCloud.activeId(),'')
  console.log('PASS portable progress, no draft export, validation, undo, quota rollback, Puter identity and independent backups')
}
lazyTests().then(profileTests).then(transferTests).catch(e=>{console.error(e);process.exitCode=1})
