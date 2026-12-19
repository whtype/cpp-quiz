/* Public navigation only encodes the page and an allowlisted chapter. */
var siteBase='https://whtype.github.io/cpp-quiz/'
var chapterList=CppLearning.COURSES.filter(function(c){return c.key})
var activePage='', activeQuestion=''
var paths={
  basics:'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18',
  arrays:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  strings:'M4 7V4h16v3M12 4v16m-4 0h8',
  functions:'M15 4c-3-2-5 0-5.5 3l-2 10c-.5 3-2.5 5-5.5 3M5 10h9m0 3 7 7m0-7-7 7',
  pointers:'M4 3l6 17 2.5-7.5L20 10zM13 13l7 7',
  objects:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  memory:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  stl:'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
  templates:'M9 3C5 3 7 9 6 11l-3 1 3 1c1 2-1 8 3 8m6-18c4 0 2 6 3 8l3 1-3 1c-1 2 1 8-3 8',
  exceptions:'M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 9v5m0 3v.1',
  modern:'M13 2 3 14h8l-1 8 11-13h-9z',
  concurrency:'M8 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm0 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm13-14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM5.5 8v8.5M18.5 8c0 7-13 1-13 8'
}
function icon(key){
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
}
function courseExists(key){return chapterList.some(function(c){return c.key===key})}
function levelName(n){return n===1?'基础难度':n===2?'进阶难度':'全部难度'}
function vSimpleHome(){
  var resume=cur.list.length&&!cur.completed
  var course=resume?cur.studyCourse:LEARN_FILTER.course
  var n=resume?cur.list.length:Math.min(20,CppLearning.select(quiz.QUESTIONS,LEARN_FILTER).length)
  var headline=resume?'继续上次的练习':course?'今天练习 <em>'+CppLearning.courseLabel(course)+'</em>':'每天 20 题，练好 <em>C++</em>'
  var detail=resume?titleOf()+' · 第 '+(cur.idx+1)+' / '+n+' 题':
    (course?levelName(LEARN_FILTER.level)+' · 本轮 '+n+' 题':
    quiz.QUESTIONS.length+' 道练习题，覆盖 12 个章节，每题都有解析。')
  var h='<section class="banner"><div class="banner-copy"><h1>'+headline+'</h1><p>'+detail+'</p>'
  h+='<div class="actions"><button class="primary" onclick="startToday()"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.6Q5 2 6.5 2.9l10 6.1q1.6 1 0 2l-10 6.1Q5 18 5 16.4Z"/></svg>'+(resume?'继续刷题':'开始刷题')+'</button>'
  h+='<a class="secondary" href="#learn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>自选练习</a></div></div>'
  h+='<img class="desk" src="site/desk.svg" alt="" fetchpriority="high"></section>'
  h+='<section class="chapters"><div class="section-title"><h2>章节练习</h2><div class="progress-info">已练 <b>'+MOCK_ANS+'</b> / '+quiz.QUESTIONS.length+' 题 <i></i> 正确率 <b>'+(MOCK_ANS?MOCK_ACC+'%':'—')+'</b></div></div><div class="chapter-grid">'
  chapterList.forEach(function(c){
    var list=CppLearning.select(quiz.QUESTIONS,{course:c.key}), done=list.filter(function(q){return PREVIEW_DONE[q.id]}).length
    h+='<a class="chapter" href="#chapter/'+c.key+'"><span class="topic-icon">'+icon(c.key)+'</span><span><strong>'+c.label+'</strong><small>'+(done?'已练 '+done+' / ':'')+list.length+' 题</small></span></a>'
  })
  return h+'</div></section>'
}
function startToday(){
  if(cur.list.length&&!cur.completed){state.page=state.mode==='exam'?'exam':'practice';render();return}
  if(!CppLearning.select(quiz.QUESTIONS,LEARN_FILTER).length)LEARN_FILTER.level=0
  homeStudy()
}
function vLearn(){
  var count=CppLearning.select(quiz.QUESTIONS,LEARN_FILTER).length
  var h='<div class="learn"><h1>自选练习</h1><label class="course-label" for="course-select">练习章节</label><select id="course-select" class="course-picker" onchange="learnCourse(this.value)">'
  CppLearning.COURSES.forEach(function(c){h+='<option value="'+c.key+'" '+(LEARN_FILTER.course===c.key?'selected':'')+'>'+c.label+'</option>'})
  h+='</select><div class="course-label">练习难度</div><div class="simple-choices">'
  SIMPLE_LEVELS.forEach(function(s){
    var total=CppLearning.select(quiz.QUESTIONS,{course:LEARN_FILTER.course,level:s.key}).length
    var chosen=LEARN_FILTER.level===s.key
    h+='<button class="simple-choice '+(chosen?'selected':'')+'" aria-pressed="'+chosen+'" '+(total?'':'disabled')+' onclick="learnChoose(\'level\','+s.key+')">'+s.name+'<small>'+(total?total+' 题':'暂无题目')+'</small></button>'
  })
  h+='</div><p class="learn-summary">本轮 '+Math.min(count,20)+' 题，优先练习未做过的题。</p><button class="btn" '+(!count?'disabled':'')+' onclick="learnStart()">'+(canContinueStudy()?'继续上次 · 第 '+(cur.idx+1)+' 题':'开始刷题')+'</button>'
  return h+'<button class="btn ghost" onclick="openInterview(LEARN_FILTER.course)">练习面试问答</button></div>'
}
function answerSheet(){
  var answered=0
  var items=cur.list.map(function(q,i){
    var a=cur.answers[q.id],done=a&&a.answered
    if(done)answered++
    var mark=done?(state.mode==='exam'?'done':a.right?'correct':'incorrect'):''
    return '<button class="'+mark+'" aria-label="第 '+(i+1)+' 题" '+(i===cur.idx?'aria-current="step"':'')+' onclick="jumpTo('+i+')">'+(i+1)+'</button>'
  })
  return '<aside class="answer-sheet"><h2>答题卡 <small>已答 '+answered+' / '+items.length+'</small></h2><div>'+items.join('')+'</div><p>可点题号跳转，交卷时未答题按错题计。</p></aside>'
}
function jumpTo(i){if(cur.list[i]){cur.idx=i;render()}}
function copyBooks(){copyText(window.BOOK_DATA.BOOKS.map(function(b){return b.title+' · '+b.author}).join('\n'),'书单已复制')}
function shareTarget(){
  var key=state.page==='learn'?LEARN_FILTER.course:state.page==='practice'&&state.mode==='study'?cur.studyCourse:''
  var interview=state.page==='interview'
  if(interview)key=ORAL_STATE.course
  var course=courseExists(key)?key:''
  var suffix=interview?'#interview'+(course?'/'+course:''):course?'#chapter/'+course:''
  return {url:siteBase+suffix,title:(course?CppLearning.courseLabel(course)+' · ':'C++ ')+(interview?'面试自测':course?'章节练习':'刷题')}
}
function shareMarkup(){
  var t=shareTarget(), qr=qrcode(0,'M')
  qr.addData(t.url);qr.make()
  var poster=t.url===siteBase?'<a class="poster" href="site/share.png" download="C++刷题网站.png">保存分享图</a>':''
  return '<button class="dismiss" aria-label="关闭" onclick="this.closest(\'dialog\').close()">×</button><h2 id="share-title">分享 '+t.title+'</h2><p>扫码打开，或复制链接发给朋友</p>'+qr.createSvgTag({cellSize:5,margin:20,scalable:true})+'<input aria-label="分享链接" readonly value="'+t.url+'" onclick="this.select()"><button class="btn" onclick="copyShare(this)">复制链接</button>'+poster
}
function openShare(){
  var dialog=document.getElementById('share-box')
  dialog.innerHTML=shareMarkup()
  dialog.showModal()
}
function copyShare(btn){
  var field=btn.previousElementSibling
  function manual(){
    field.focus();field.select()
    var copied=false
    try{copied=document.execCommand('copy')}catch(e){}
    btn.textContent=copied?'链接已复制':'请手动复制上方链接'
  }
  if(navigator.clipboard&&window.isSecureContext){
    navigator.clipboard.writeText(field.value).then(function(){btn.textContent='链接已复制'},manual)
  }else manual()
}
function routeName(){
  if(state.page==='wrong')return state.tab
  if(state.page==='learn'&&LEARN_FILTER.course)return 'chapter/'+LEARN_FILTER.course
  if(state.page==='interview'&&ORAL_STATE.course)return 'interview/'+ORAL_STATE.course
  return state.page==='practice'||state.page==='exam'?'session':state.page
}
function mountPage(el,html){
  var route=routeName(),page=state.page
  if(window.history&&location.hash.slice(1)!==route){
    var change=!activePage||activePage===page||page==='result'?'replaceState':'pushState'
    if(location.hash||route!=='home')history[change](null,'',location.pathname+location.search+(route==='home'?'':'#'+route))
  }
  var qid=(page==='practice'||page==='exam')?cur.idx:page==='interview'?(CppInterview.current(CppInterviewCards,ORAL_STATE)||{}).id:''
  var moved=activePage!==page||activeQuestion!==qid
  activePage=page;activeQuestion=qid
  el.className='wrap page-'+page
  el.innerHTML=html
  if(document.querySelectorAll){
    document.querySelectorAll('.toolbar nav a').forEach(function(a){
      if(a.hash==='#'+route.split('/')[0])a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    })
    document.getElementById('storage-status').textContent=webStorageFailed?'浏览器无法保存记录，请检查存储权限':'学习记录保存在当前浏览器'
    if(moved)window.scrollTo(0,0)
    var label={learn:CppLearning.courseLabel(LEARN_FILTER.course),interview:'面试自测',wrong:state.tab==='fav'?'我的收藏':'错题本',books:'C++ 书单',practice:titleOf(),exam:'模拟考试',result:'练习结果',import:'导入题目'}[page]
    document.title=label?label+' | C++ 刷题':'C++ 刷题 | 在线练习与面试自测'
  }
}
function routeToPage(){
  var hash=location.hash.slice(1),parts=hash.split('/'),key=parts[1]
  closeBook()
  state.openIdx=-1
  if(parts[0]==='chapter'&&courseExists(key)){openCourse(key);return}
  if(parts[0]==='interview'){openInterview(courseExists(key)?key:undefined);return}
  if(hash==='wrong'||hash==='fav'){state.tab=hash;state.page='wrong'}
  else if(hash==='session'&&cur.list.length&&!cur.completed)state.page=state.mode==='exam'?'exam':'practice'
  else if(hash==='result'&&cur.completed)state.page='result'
  else if(['bank','learn','books','import'].indexOf(hash)>=0)state.page=hash
  else if(hash.indexOf('books-')===0){state.page='books';render();openBook(hash.slice(6));return}
  else if(/^(practice(-[\w-]+)?|random|exam)$/.test(hash)){
    var p=hash.split('-'),m=p[0]==='practice'?'seq':p[0]
    if(['wrong','fav','random','seq'].indexOf(p[1])>=0)m=p.splice(1,1)[0]
    state.page='home';startPractice(m,p[1]||'')
    if(state.page==='home')render()
    return
  }else state.page='home'
  render()
}
window.addEventListener('hashchange',routeToPage)
document.addEventListener('keydown',function(e){
  if(e.key==='Escape')closeBook()
})
setInterval(function(){
  if(state.page==='practice'||state.page==='exam'){
    var timer=document.querySelector('.qm-timer')
    if(timer)timer.textContent=webTime()
  }
},1000)
routeToPage()
