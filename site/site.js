/* Public links include only allowlisted chapters and units, never progress. */
function chapterRoute(course,unit){
  var key=CppLearning.studyUnit(course,unit)
  return 'chapter/'+course+(key?'/'+key:'')
}
function lessonName(course,unit){
  var item=CppLearning.units(course).find(function(u){return u[0]===unit})
  return item?item[1]:CppLearning.courseLabel(course)
}
var siteBase='https://whtype.github.io/cpp-quiz/'
var chapterList=CppLearning.PRACTICE_COURSES.filter(function(c){return c.key})
var activePage='', activeQuestion=''
function changeTheme(){
  var root=document.documentElement,theme=root.dataset.theme==='dark'?'light':'dark'
  root.dataset.theme=theme
  try{localStorage.setItem('quizTheme',theme)}catch(e){}
  syncTheme()
}
function syncTheme(){
  var dark=document.documentElement.dataset.theme==='dark'
  document.getElementById('theme').setAttribute('aria-pressed',String(dark))
  document.querySelector('meta[name="theme-color"]').content=dark?'#161b22':'#ffffff'
}
if(document.querySelector)syncTheme()
var paths={
  list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  calendar:'M4 6q0-1 2-1h12q2 0 2 2v12q0 2-2 2H6q-2 0-2-2ZM8 3v4m8-4v4M4 10h16m-12 5 3 3 5-5',
  flag:'M5 21V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0',
  adjust:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m7 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4',
  review:'M4 5h16v14H4zM8 2v5m8-5v5m-4 3v3m0 3v.1',
  right:'m9 5 7 7-7 7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  talk:'M4 4h16v12H9l-5 4V4zM8 8h8M8 12h5',
  trace:'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
  algorithms:'M9 3h6v6H9zM2 15h6v6H2zM16 15h6v6h-6zM12 9v3m-7 3v-3h14v3',
  systems:'M3 4h18v13H3zM8 21h8m-4 0v-4',
  network:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  engineering:'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
  star:'m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
  back:'M19 12H5m6-6-6 6 6 6',
  clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2',
  check:'M5 12l5 5 9-10', cross:'M6 6l12 12M6 18 18 6',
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
function levelName(n){return n===1?'基础难度':n===2?'进阶难度':n===3?'挑战难度':'全部难度'}
function vSimpleHome(){return choiceHome()}
function startToday(){
  if(cur.list.length&&!cur.completed){state.page=state.mode==='exam'?'exam':'practice';render();return}
  if(!CppLearning.select(quiz.QUESTIONS,LEARN_FILTER).length)LEARN_FILTER.level=0
  homeStudy()
}
function vLearn(){
  var f=LEARN_FILTER, resume=canContinueStudy()
  var pool=CppLearning.select(quiz.QUESTIONS,f)
  var fresh=pool.filter(function(q){return !PREVIEW_DONE[q.id]}).length
  var count=resume?cur.list.length:Math.min(pool.length,roundCount(f.count))
  var choices='', options=''
  var tabs=CppLearning.PRACTICE_COURSES.map(function(c,i){
    var size=CppLearning.select(quiz.QUESTIONS,{course:c.key}).length
    var selected=c.key===f.course
    options+='<option value="'+c.key+'" '+(selected?'selected':'')+'>'+c.label+' · '+size+' 题</option>'
    return '<button class="chapter" aria-pressed="'+selected+'" onclick="learnCourse(\''+c.key+'\')">'+
      (i?'<span class="topic-icon">'+icon(c.key)+'</span>':'')+
      '<span><strong>'+c.label+'</strong><small>'+size+' 题</small></span></button>'
  })
  var end=CppLearning.COURSES.length
  choices='<section class="catalog"><div class="catalog-head"><h1>选择章节</h1>'+tabs[0]+'</div>'+
    '<div class="chapter-grid">'+tabs.slice(1,end).join('')+'</div><h2>拓展练习</h2>'+
    '<div class="chapter-grid extras">'+tabs.slice(end).join('')+'</div></section>'
  var h='<section class="learn setup"><div class="compact-course"><label for="course-select">选择章节</label>'+
    '<select id="course-select" class="course-picker" onchange="learnCourse(this.value)">'+options+'</select></div>'
  h+='<div class="setup-title"><h2>'+CppLearning.courseLabel(f.course)+'</h2><span>本轮练习</span></div>'
  var units=CppLearning.units(f.course)
  if(units.length){
    h+='<label class="course-label unit-label" for="unit-picker">知识点</label>'+
      '<select id="unit-picker" class="course-picker" onchange="learnUnit(this.value)">'+
      '<option value="">全部知识点 · '+CppLearning.select(quiz.QUESTIONS,{course:f.course}).length+' 题</option>'
    units.forEach(function(u){
      var size=CppLearning.select(quiz.QUESTIONS,{course:f.course,unit:u[0]}).length
      h+='<option value="'+u[0]+'" '+(f.unit===u[0]?'selected':'')+'>'+u[1]+' · '+size+' 题</option>'
    })
    h+='</select>'
  }
  h+='<div class="course-label">难度</div><div class="round-choices">'
  SIMPLE_LEVELS.forEach(function(s){
    var total=CppLearning.select(quiz.QUESTIONS,{course:f.course,unit:f.unit,level:s.key}).length
    h+='<button aria-pressed="'+(s.key===f.level)+'" '+(total?'':'disabled')+' onclick="learnChoose(\'level\','+s.key+')">'+s.name+'<small>'+total+' 题</small></button>'
  })
  h+='</div><div class="course-label">每轮题数</div><div class="round-choices">'
  ;[10,20,50].forEach(function(n){
    h+='<button aria-pressed="'+(n===roundCount(f.count))+'" onclick="learnChoose(\'count\','+n+')">'+n+' 题</button>'
  })
  h+='</div><div class="round-info" aria-live="polite"><b>共 '+pool.length+' 题</b> · 未练 '+fresh+' 题<p>'+
    (resume?'已保存进度，继续第 '+(cur.idx+1)+' 题。':(count<roundCount(f.count)?'本轮实际 '+count+' 题。':'')+(fresh?'优先出未练题，再补练习次数少的题。':'本轮优先复习练习次数少的题。'))+'</p></div>'
  h+='<button class="btn" '+(!count?'disabled':'')+' onclick="learnStart()">'+(resume?'继续练习 · 第 '+(cur.idx+1)+' / '+count+' 题':'开始刷题 · '+count+' 题')+'</button>'
  if(CppLearning.COURSES.some(function(c){return c.key===f.course}))h+='<button class="oral-entry" onclick="openInterview(LEARN_FILTER.course)">面试自测 · 练口述与追问 →</button>'
  if(CppLearning.COURSES.some(function(c){return c.key===f.course}))h+='<a class="lab-link" href="#coding/'+(f.course||'basics')+'">手写实战 · 下载带测试的代码</a>'
  return choices+h+'</section>'
}
function answerSheet(mobile){
  var answered=0,correct=0,exam=state.mode==='exam'
  var items=cur.list.map(function(q,i){
    var a=cur.answers[q.id],done=a&&a.answered
    if(done){answered++;if(a.right)correct++}
    var mark=done?(exam?'done':a.right?'correct':'incorrect'):''
    var label=done?(exam?'已答':a.right?'正确':'错误'):'未答'
    return '<button class="'+mark+'" aria-label="第 '+(i+1)+' 题，'+label+'" '+(i===cur.idx?'aria-current="step"':'')+' onclick="jumpTo('+i+')">'+(i+1)+'</button>'
  })
  var pct=100*answered/items.length
  return '<aside class="answer-sheet"><h2>答题卡 <small>已答 '+answered+' / '+items.length+'</small>'+
    (mobile?'<button class="close-sheet" aria-label="关闭" onclick="this.closest(\'dialog\').close()">×</button>':'')+'</h2>'+
    '<progress value="'+answered+'" max="'+items.length+'">'+Math.round(pct)+'%</progress>'+
    '<div class="numbers">'+items.join('')+'</div><section class="legend">'+
    (exam?'<span class="answered">已答 '+answered+'</span>':'<span class="good">正确 '+correct+'</span><span class="bad">错误 '+(answered-correct)+'</span>')+
    '<span>未答 '+(items.length-answered)+'</span></section><p>点击题号跳转，交卷时未答题计错。</p>'+
    (mobile?'':'<section class="shortcuts"><kbd>A</kbd> – <kbd>'+LETTERS[cur.list[cur.idx].options.length-1]+'</kbd> 选答案　<kbd>↵</kbd> 确认或下一题<br><kbd>←</kbd> <kbd>→</kbd> 切换题目　<kbd>S</kbd> 收藏</section>')+'</aside>'
}
function showSheet(){
  cancelAuto()
  var dialog=document.getElementById('mobile-sheet')
  dialog.innerHTML=answerSheet(true)
  dialog.showModal()
  dialog.querySelector('[aria-current]').focus()
}
function jumpTo(i){
  var dialog=document.getElementById('mobile-sheet')
  if(dialog.open)dialog.close()
  if(cur.list[i]){cur.idx=i;render()}
}
function copyBooks(){copyText(window.BOOK_DATA.BOOKS.map(function(b){return b.title+' · '+b.author}).join('\n'),'书单已复制')}
function shareTarget(){
  if(state.page==='coding')return {url:siteBase+'#coding/'+state.lab,title:CppLearning.courseLabel(state.lab)+' · 手写实战'}
  var key=state.page==='learn'?LEARN_FILTER.course:state.page==='practice'&&state.mode==='study'?cur.studyCourse:''
  var interview=state.page==='interview'
  if(interview)key=ORAL_STATE.course
  var course=courseExists(key)?key:''
  var unit=state.page==='learn'?LEARN_FILTER.unit:state.page==='practice'?cur.studyUnit:''
  var suffix=interview?'#interview'+(course?'/'+course:''):course?'#'+chapterRoute(course,unit):''
  return {url:siteBase+suffix,title:(course?lessonName(course,unit)+' · ':'C++ ')+(interview?'面试自测':course?'章节练习':'刷题')}
}
function shareMarkup(){
  var t=shareTarget(), qr=qrcode(0,'M')
  qr.addData(t.url);qr.make()
  var poster=t.url===siteBase?'<a class="poster" href="site/share.png" download="C++刷题网站.png">保存分享图</a>':''
  return '<button class="dismiss" aria-label="关闭" onclick="this.closest(\'dialog\').close()">×</button><h2 id="share-title">分享 '+t.title+'</h2><p>扫码打开，或复制链接发给朋友</p>'+qr.createSvgTag({cellSize:5,margin:20,scalable:true})+'<input aria-label="分享链接" readonly value="'+t.url+'" onclick="this.select()"><button class="btn" onclick="copyShare(this)">复制链接</button>'+poster
}
function openShare(){
  cancelAuto()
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
  if(state.page==='coding')return 'coding/'+state.lab
  if(state.page==='wrong')return state.tab
  if(state.page==='learn'&&LEARN_FILTER.course)return chapterRoute(LEARN_FILTER.course,LEARN_FILTER.unit)
  if(state.page==='interview'&&ORAL_STATE.course)return 'interview/'+ORAL_STATE.course
  return state.page==='practice'||state.page==='exam'?'session':state.page
}
function mountPage(el,html){
  var route=routeName(),page=state.page
  if(window.history&&location.hash.slice(1)!==route){
    var change=!activePage||activePage===page||page==='result'?'replaceState':'pushState'
    if(location.hash||route!=='home')history[change](null,'',location.pathname+location.search+(route==='home'?'':'#'+route))
  }
  var qid=page==='coding'?state.lab:(page==='practice'||page==='exam')?cur.idx:page==='interview'?(CppInterview.current(CppInterviewCards,ORAL_STATE)||{}).id:''
  var moved=activePage!==page||activeQuestion!==qid
  activePage=page;activeQuestion=qid
  el.className='wrap page-'+page
  el.innerHTML=html
  if(page==='home')requestAnimationFrame(loadDirectory)
  if(document.querySelectorAll){
    document.getElementById('progress-menu').open=false
    updateProgress()
    var activeNumber=el.querySelector('.numbers [aria-current]')
    if(activeNumber){
      var grid=activeNumber.parentElement
      grid.scrollTop=activeNumber.offsetTop-grid.offsetTop-(grid.clientHeight-activeNumber.clientHeight)/2
    }
    document.querySelectorAll('.toolbar nav a').forEach(function(a){
      if(a.hash==='#'+(page==='coding'?'interview':route.indexOf('chapter/')===0?'learn':route.split('/')[0]))a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    })
    document.getElementById('storage-status').textContent=webStorageFailed?'浏览器无法保存记录，请检查存储权限':'学习记录保存在当前浏览器'
    if(moved)window.scrollTo(0,0)
    var label={coding:'手写实战',learn:CppLearning.courseLabel(LEARN_FILTER.course),interview:'面试自测',wrong:state.tab==='fav'?'我的收藏':'错题本',books:'C++ 书单',practice:titleOf(),exam:'模拟考试',result:'练习结果',import:'导入题目'}[page]
    document.title=label?label+' | C++ 刷题':'C++ 刷题 | 选择题库与章节练习'
  }
}
function routeToPage(){
  var hash=location.hash.slice(1),parts=hash.split('/'),key=parts[1]
  closeBook()
  var sheet=document.getElementById('mobile-sheet')
  if(sheet.open)sheet.close()
  state.openIdx=-1
  if(parts[0]==='coding'){
    state.page='coding'
    state.lab=CppLearning.COURSES.some(function(c){return c.key&&c.key===key})?key:'basics'
    render();return
  }
  if(parts[0]==='chapter'&&courseExists(key)){openCourse(key,parts[2]);return}
  if(parts[0]==='interview'){openInterview(CppLearning.COURSES.some(function(c){return c.key===key})?key:undefined);return}
  if(hash==='wrong'||hash==='fav'){reviewPage=0;state.tab=hash;state.page='wrong'}
  else if(hash==='session'&&cur.list.length&&!cur.completed)state.page=state.mode==='exam'?'exam':'practice'
  else if(hash==='result'&&cur.completed)state.page='result'
  else if(['learn','books','import'].indexOf(hash)>=0)state.page=hash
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

document.addEventListener('click',function(e){
  if(!e.target.closest('#progress-menu'))document.getElementById('progress-menu').open=false
})
document.addEventListener('keydown',function(e){
  var progress=document.getElementById('progress-menu')
  if(e.key==='Escape'){closeBook();progress.open=false}
  if(progress.open)return
  if(state.page==='home'&&e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&
     !e.target.closest('input,textarea,select,dialog,[contenteditable]')){
    var input=document.getElementById('query')
    if(input){e.preventDefault();input.focus();input.select()}
    return
  }
  if(state.loading||!['exam','practice'].includes(state.page)||e.repeat||e.altKey||e.ctrlKey||e.metaKey||
    document.querySelector('dialog[open]')||e.target.closest('input:not([role=switch]),textarea,select,[contenteditable]'))return
  var key=e.key.toUpperCase(),q=cur.list[cur.idx],a=cur.answers[q.id]
  if(/^[A-H1-8]$/.test(key)){
    e.preventDefault()
    pick(Number(key)?Number(key)-1:LETTERS.indexOf(key))
  }else if(key==='ARROWLEFT'){e.preventDefault();prev()}
  else if(key==='ARROWRIGHT'&&a&&a.answered){e.preventDefault();advance()}
  else if(key==='S'){e.preventDefault();toggleFav()}
  else if(key==='ENTER'&&!e.target.closest('button,a,summary')){
    e.preventDefault()
    if(a&&a.answered)advance()
    else if(q.type==='multi')submitMulti()
  }
})
setInterval(function(){
  if(state.page==='practice'||state.page==='exam'){
    var timer=document.querySelector('.qm-timer')
    if(timer)timer.textContent=webTime()
  }
},1000)
QuizLoader.boot(function(){
  webBoot()
  window.addEventListener('hashchange',routeToPage)
  routeToPage()
})
