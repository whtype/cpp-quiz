/* Only persist practice changes from this tab, not a stale copy on navigation. */
var lastPracticeSnapshot=''
function webResult(){
  var correct=cur.list.filter(function(q){var a=cur.answers[q.id];return a&&a.answered&&a.right}).length
  return {correct:correct,total:cur.list.length,score:cur.list.length?Math.round(correct*100/cur.list.length):0}
}
function webSync(){
  if(cur.list.length&&['practice','exam','result'].indexOf(state.page)>=0){
    var attempts=0
    cur.list.forEach(function(q){
      var a=cur.answers[q.id]
      if(cur.completed&&(!a||!a.answered))a=cur.answers[q.id]={picked:[],answered:true,right:false}
      if(a&&a.answered&&!a.recorded&&(state.mode!=='exam'||cur.completed)){
        WebStore.record(q.id,!!a.right,a.picked);a.recorded=true
        if(a.picked.length)attempts++
      }
    })
    if(attempts)todayCount(attempts)
    var snapshot={mode:state.mode,directory:['directory','retry'].includes(state.mode)?cur.directory:undefined,cat:state.cat,count:cur.studyCount||20,level:cur.studyLevel||0,course:cur.studyCourse||'',unit:cur.studyUnit||'',
      list:cur.list.map(function(q){return q.id}),idx:cur.idx,answers:cur.answers,
      startedAt:cur.startedAt,finishedAt:cur.finishedAt,completed:!!cur.completed}
    var serialized=JSON.stringify(snapshot)
    if(serialized!==lastPracticeSnapshot){
      if(cur.completed){WebStore.clearProgress();WebStore.setSession(snapshot)}
      else WebStore.saveProgress(snapshot)
      if(state.mode==='study')WebStore.setPref('learning',{course:cur.studyCourse,unit:cur.studyUnit||'',level:cur.studyLevel,count:cur.studyCount})
      lastPracticeSnapshot=serialized
    }
  }
  refreshWebStats()
}
function refreshWebStats(){
  var s=WebStore.getStats()
  PREVIEW_DONE={}
  Object.keys(s.records).forEach(function(id){if(s.records[id].t)PREVIEW_DONE[id]=s.records[id].t})
  MOCK_ANS=quiz.QUESTIONS.filter(function(q){return PREVIEW_DONE[q.id]}).length
  MOCK_ACC=WebStore.accuracy()
  MOCK_WRONG=[];MOCK_FAV=[]
  var wrong=new Set(s.wrong),fav=new Set(s.fav)
  quiz.QUESTIONS.forEach(function(q,i){if(wrong.has(q.id))MOCK_WRONG.push(i);if(fav.has(q.id))MOCK_FAV.push(i)})
  if(state.page==='wrong'||state.mode==='wrong'&&state.page==='result')MOCK_WRONG.sort(function(a,b){return s.wrongCount[quiz.QUESTIONS[b].id]-s.wrongCount[quiz.QUESTIONS[a].id]})
}
function toggleFav(){
  var q=cur.list[cur.idx];if(!q)return
  var on=WebStore.toggleFav(q.id);render();flash(on?'已收藏':'已取消收藏')
}
function removeReview(index){
  var list=state.tab==='wrong'?MOCK_WRONG:MOCK_FAV,q=quiz.QUESTIONS[list[index]]
  if(!q)return
  state.openIdx=-1
  if(state.tab==='wrong')WebStore.removeWrong(q.id);else WebStore.toggleFav(q.id)
  render()
}
function importWeb(){
  var before=quiz.QUESTIONS.length
  var imported=(window.PARSE_LIST||[]).filter(function(q){return !quiz.getById(q.id)})
  quiz.setExtra(quiz.getExtra().concat(imported));WebStore.saveRemote(quiz.getExtra())
  window.PARSE_LIST=null;render();flash('新增 '+(quiz.QUESTIONS.length-before)+' 题')
}
function webTime(){
  var sec=Math.max(0,Math.floor(((cur.finishedAt||Date.now())-(cur.startedAt||Date.now()))/1000))
  return Math.floor(sec/60)+':'+('0'+sec%60).slice(-2)
}
function filterResults(onlyErrors){
  state.onlyErrors=onlyErrors;state.openIdx=-1;render()
}
function vResult(){
  var r=webResult(),errors=r.total-r.correct,only=state.onlyErrors&&errors>0
  var h='<section class="scorecard"><div><h1>本轮完成</h1><p>答对 '+r.correct+' / '+r.total+' 题 · 用时 '+webTime()+'</p></div>'+
    '<b><span>'+r.score+'</span> 分</b></section><div class="btns"><button class="btn ghost" onclick="backToSetup()">返回'+(state.mode==='study'?'选题':'列表')+'</button>'+
    (state.mode==='retry'?'':'<button class="btn '+(errors?'plain':'')+'" onclick="practiceAgain()">'+(state.mode==='wrong'&&!MOCK_WRONG.length?'返回题库':'再来一组')+'</button>')+
    (errors?'<button class="btn" onclick="retryErrors()">重练错题 · '+errors+'</button>':state.mode==='retry'?'<button class="btn" onclick="continueAfterRetry()">继续刷题</button>':'')+'</div>'
  h+='<div class="review-head"><h2>逐题解析</h2><button aria-pressed="'+!only+'" onclick="filterResults(false)">全部 '+r.total+'</button>'+
    '<button '+(!errors?'disabled':'')+' aria-pressed="'+!!only+'" onclick="filterResults(true)">只看错题 '+errors+'</button></div><div class="items">'
  cur.list.forEach(function(q,i){
    var a=cur.answers[q.id]||{picked:[],right:false},open=state.openIdx===i
    if(only&&a.right)return
    h+='<div class="it '+(open?'open':'')+'"><button class="it-head" aria-expanded="'+open+'" onclick="toggleItem('+i+')">'+
      '<span class="it-no">'+(i+1)+'</span><span class="it-q">'+esc(reviewTitle(q,open))+'</span><span class="it-mark '+(a.right?'good':'bad')+'">'+(a.right?'✓':a.picked.length?'✕':'未答')+'</span></button>'
    if(open)h+='<div class="it-body">'+codeBlock(q.code)+optionsView(q,a,true,true)+explanation(q,a)+'</div>'
    h+='</div>'
  })
  h+='</div><a class="link" href="#wrong">查看错题本 →</a>'
  if(state.mode==='study'&&cur.studyCourse&&CppLearning.COURSES.some(function(c){return c.key===cur.studyCourse})){
    h+='<div class="more-links"><a href="#interview/'+cur.studyCourse+'">本章面试自测</a><a href="#coding/'+cur.studyCourse+'">本章手写实战</a></div>'
  }
  return h
}
function openCourse(key,requestedUnit){
  var unit=CppLearning.studyUnit(key,requestedUnit)
  var resume=cur.list.length&&!cur.completed&&state.mode==='study'&&cur.studyCourse===key&&(!unit||cur.studyUnit===unit)
  LEARN_FILTER.course=key
  LEARN_FILTER.unit=resume?cur.studyUnit||'':unit
  LEARN_FILTER.level=resume?cur.studyLevel:0
  if(resume)LEARN_FILTER.count=roundCount(cur.studyCount)
  go('learn')
}
function webBoot(){
  quiz.setExtra(WebStore.getRemote())
  var saved=WebStore.getPref('learning',{level:1,course:'basics'})
  LEARN_FILTER={unit:CppLearning.studyUnit(saved.course,saved.unit),level:[0,1,2,3].indexOf(saved.level)>=0?saved.level:1,
    course:CppLearning.PRACTICE_COURSES.some(function(c){return c.key===saved.course})?saved.course:'',count:roundCount(saved.count)}
  var p=WebStore.getProgress()||WebStore.getSession()
  if(p){
    var list=quiz.getByIds(p.list)
    if(list.length&&list.length===p.list.length){
      cur={list:list,directory:p.directory,idx:Math.min(p.idx||0,list.length-1),answers:p.answers||{},resumed:!p.completed,
        completed:!!p.completed,studyCount:roundCount(p.count),studyLevel:p.level,studyCourse:p.course||'',studyUnit:CppLearning.studyUnit(p.course,p.unit),startedAt:p.startedAt,finishedAt:p.finishedAt}
      state.mode=p.mode;state.cat=p.cat||''
    } // A transient catalog failure must not erase a saved cloud-only session.
  }
  var baseRender=render
  render=function(){webSync();baseRender()}
  webSync()
  window.addEventListener('pagehide',webSync)
}
