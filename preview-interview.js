/* Browser presentation of the same interview model used by the mini-program. */
// Use the pre-3.7 snapshot as a fallback. Independent keys prevent concurrent
// writes to different chapters or grades from replacing one another.
var ORAL_STATE
function oralReadRound(key){
  return wx.getStorageSync('oral_round_'+key)||ORAL_STATE.sessions[key]
}
function oralReadGrade(id){
  var saved=wx.getStorageSync('oral_grade_'+id)
  if(saved)ORAL_STATE.records[id]=saved
}
function loadOralStorage(){
  ORAL_STATE=WebStore.getPref('interviewPractice',{})||{}
  ORAL_STATE.sessions=ORAL_STATE.sessions||{}
  ORAL_STATE.records=ORAL_STATE.records||{}
  var lastOralCourse=wx.getStorageSync('oral_course')
  if(typeof lastOralCourse==='string')ORAL_STATE.course=lastOralCourse
  CppLearning.COURSES.forEach(function(c){
    var key=c.key||'all',round=oralReadRound(key)
    if(round)ORAL_STATE.sessions[key]=round
  })
  CppInterviewCards.forEach(function(q){oralReadGrade(q.id)})
}
window.addEventListener('storage',function(event){
  var prefix=webPrefix+'oral_grade_'
  if(ORAL_STATE&&event.key&&event.key.indexOf(prefix)===0)oralReadGrade(event.key.slice(prefix.length))
})
var oralPending={}
function loadOralChapter(course){
  if(!oralPending[course])oralPending[course]=new Promise(function(resolve,reject){
    var script=document.createElement('script')
    script.src='data/interview/'+course+'.js?v=3.8.0'
    script.onload=function(){
      script.remove()
      try{
        OralBank.fill(CppInterviewCards,course,window['ORAL_'+course.toUpperCase()])
        resolve()
      }catch(e){reject(e)}
    }
    script.onerror=function(){script.remove();reject(Error('面试题加载失败'))}
    document.head.appendChild(script)
  }).finally(function(){delete oralPending[course]})
  return oralPending[course]
}
function loadOralRound(){
  var ids=ORAL_STATE.sessions[ORAL_STATE.course||'all'].ids,missing=[]
  CppInterviewCards.forEach(function(q){
    if(!q.prompt&&ids.indexOf(q.id)>=0&&missing.indexOf(q.course)<0)missing.push(q.course)
  })
  return missing.length?Promise.all(missing.map(loadOralChapter)):null
}
function oralSave(){
  var key=ORAL_STATE.course||'all'
  wx.setStorageSync('oral_round_'+key,ORAL_STATE.sessions[key])
}
// Discard events from an older view when another tab updated this same round.
function oralSync(){
  var key=ORAL_STATE.course||'all',latest=oralReadRound(key)
  if(JSON.stringify(ORAL_STATE.sessions[key])===JSON.stringify(latest))return true
  ORAL_STATE.sessions[key]=latest
  CppInterview.open(CppInterviewCards,ORAL_STATE,ORAL_STATE.course,Date.now())
  render()
  flash('此章节已在其他页面更新，已载入最新进度')
  return false
}
function openInterview(course,restart){
  if(restart&&!oralSync())return
  if(course===undefined)course=ORAL_STATE.course
  var key=course||'all',saved=oralReadRound(key)
  if(saved)ORAL_STATE.sessions[key]=saved
  CppInterview.open(CppInterviewCards,ORAL_STATE,course,Date.now(),restart)
  wx.setStorageSync('oral_course',ORAL_STATE.course)
  if(saved!==ORAL_STATE.sessions[ORAL_STATE.course||'all'])oralSave()
  state.page='interview';render()
}
function oralChoose(course){openInterview(course)}
function oralDraft(id,value){if(oralSync()&&CppInterview.draft(CppInterviewCards,ORAL_STATE,id,value))oralSave()}
function oralReveal(id){
  if(!oralSync()||!CppInterview.reveal(CppInterviewCards,ORAL_STATE,id))return
  oralSave();render()
  var answer=document.getElementById('oral-answer')
  if(answer&&answer.scrollIntoView)answer.scrollIntoView({block:'start'})
}
function oralRetry(){
  if(oralSync()&&CppInterview.retryWeak(CppInterviewCards,ORAL_STATE)){oralSave();render()}
}
function oralRate(id,grade){
  if(!oralSync())return
  oralReadGrade(id)
  if(CppInterview.rate(CppInterviewCards,ORAL_STATE,id,grade,Date.now())){
    wx.setStorageSync('oral_grade_'+id,ORAL_STATE.records[id])
    oralSave();render()
  }
}
function oralRecap(v){
  var h='<div class="oral-finish"><div class="oral-title serif">本轮复盘</div>'
  h+='<div class="oral-prompt">'+(v.weakCount?'还有 '+v.weakCount+' 题需要巩固，先重练没讲清的部分。':'这轮都能讲清了，过几天再试试。')+'</div><div class="oral-list">'
  v.review.forEach(function(r){
    var card=CppInterviewCards.find(function(c){return c.id===r.id})
    var extra=card&&card.unit&&r.grade!==2?'<a class="oral-revisit" href="#'+chapterRoute(card.course,card.unit)+'">练相关代码 →</a>':''
    h+='<div class="oral-row"><span>'+esc(r.title)+extra+'</span><span class="oral-grade '+(r.grade===2?'oral-good':'')+'">'+r.label+'</span></div>'
  })
  h+='</div>'
  if(v.weakCount)h+='<button class="btn" onclick="oralRetry()">只重练薄弱题 · '+v.weakCount+' 题</button>'
  h+='<button class="btn '+(v.weakCount?'ghost':'')+'" onclick="openInterview(ORAL_STATE.course,true)">再练一组</button>'
  return h+'<div class="oral-note">按自评安排复习，优先出到期题，再练新题。自评不计入选择题正确率。</div></div>'
}
function vInterview(){
  var v=CppInterview.view(CppInterviewCards,ORAL_STATE,Date.now()),q=v.card,s=v.summary
  var h='<div class="nav"><button class="nav-back oral-back" aria-label="返回首页" onclick="go(\'home\')">‹</button><div class="nav-title">面试自测</div></div><div class="interview">'
  if(!v.completed)h+='<div class="oral-intro">先说结论，再解释原因、举例子。每轮最多 5 题，每题两轮追问。</div>'
  h+='<select class="oral-picker" aria-label="自测章节" onchange="oralChoose(this.value)">'
  CppLearning.COURSES.forEach(function(c){
    var counts=CppInterview.summary(CppInterviewCards,{},c.key,Date.now())
    h+='<option value="'+c.key+'" '+(ORAL_STATE.course===c.key?'selected':'')+'>'+c.label+' · '+counts.spoken+' 道口述'+(counts.written?' + '+counts.written+' 道手写':'')+'</option>'
  })
  h+='</select><div class="oral-progress">已自测 '+s.attempted+' / '+s.total+' · 到期复习 '+s.due+' · 自评能讲清 '+s.clear+'</div>'
  if(v.completed)return h+oralRecap(v)+'<a class="lab-link" href="#coding/'+(ORAL_STATE.course||'basics')+'">手写实战 · 下载带测试的代码 →</a></div>'
  h+='<div class="oral-meta">'+v.position+' / '+v.total+' · '+CppLearning.courseLabel(q.course)+' · '+q.kind+' · 建议 '+q.minutes+' 分钟</div><div class="oral-title serif">'+esc(q.title)+'</div><div class="oral-prompt">'+esc(q.prompt)+'</div>'
  if(q.starter)h+='<pre class="oral-code">'+esc(q.starter)+'</pre>'
  if(q.kind==='手写')h+='<div class="oral-note">在下方或本地编辑器写代码；本页不运行代码。</div>'
  h+='<textarea class="oral-draft" aria-label="我的回答" maxlength="12000" placeholder="'+(q.kind==='口述'?'试着说给面试官听。也可以记下关键词，方便复盘。':'写下思路或代码（可选，自动保存）')+'" oninput="oralDraft(\''+q.id+'\',this.value)">'+esc(v.draft)+'</textarea>'
  if(!v.revealed)return h+'<button class="btn" onclick="oralReveal(\''+q.id+'\')">我答完了，看要点</button></div>'
  h+='<div class="oral-answer" id="oral-answer">'
  if(v.previousDraft)h+='<details><summary class="oral-toggle">对照上次回答</summary><pre class="oral-code">'+esc(v.previousDraft)+'</pre></details>'
  if(q.sample)h+='<div class="oral-heading">口述示范</div><div class="oral-explain">'+esc(q.sample)+'</div>'
  h+='<div class="oral-heading">'+(q.group==null?'刚才独立答到了哪些要点？':'能说清这条原理吗？')+'</div>'
  q.points.forEach(function(t){h+='<label class="oral-point oral-check"><input type="checkbox"><span>'+esc(t)+'</span></label>'})
  h+='<div class="oral-heading">常见误区</div>'
  q.pitfalls.forEach(function(t){h+='<div class="oral-point">• '+esc(t)+'</div>'})
  h+='<div class="oral-heading">追问 1 / 2</div><div class="oral-prompt">'+esc(q.followUp)+'</div>'
  h+='<details><summary class="oral-toggle">查看追问解析</summary><div class="oral-explain">'+esc(q.followUpAnswer)+'</div>'
  h+='<div class="oral-heading">追问 2 / 2</div><div class="oral-prompt">'+esc(q.deepQuestion)+'</div>'
  h+='<details><summary class="oral-toggle">查看第二问解析</summary><div class="oral-explain">'+esc(q.deepAnswer)+'</div></details></details>'
  if(q.solution)h+='<details><summary class="oral-toggle">查看参考实现</summary><pre class="oral-code">'+esc(q.solution)+'</pre></details>'
  if(q.checks){h+='<div class="oral-heading">自己验证这些边界</div>';q.checks.forEach(function(t){h+='<div class="oral-point">• '+esc(t)+'</div>'})}
  if(q.reference&&/^https:\/\//.test(q.reference.url))h+='<a class="oral-toggle" target="_blank" rel="noopener noreferrer" href="'+esc(q.reference.url).replace(/"/g,'&quot;')+'">参考资料 · '+esc(q.reference.title)+' ↗</a>'
  h+='<div class="oral-note">按独立回答自评。能用自己的例子解释原理、答出追问，再选“能讲清”。</div><div class="oral-ratings">'
  ;['还不会','需巩固','能讲清'].forEach(function(label,i){h+='<button class="oral-rate" onclick="oralRate(\''+q.id+'\','+i+')">'+label+'<span>'+['明天复习','3 天后复习','7 天后复习'][i]+'</span></button>'})
  h+='</div>'
  if(q.unit)h+='<a class="lab-link" href="#'+chapterRoute(q.course,q.unit)+'">用代码验证 · '+esc(lessonName(q.course,q.unit))+' →</a>'
  return h+'</div></div>'
}
