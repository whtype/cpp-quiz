/* Search and practise from a compact title index. Bodies still load by round. */
var directoryPageSize=15, directoryRequest, returnToList=false, directoryRows=[], matches=[]
var filtersDefault={course:'',unit:'',level:'',kind:'',status:'',term:'',page:1}
var filtersNow=Object.assign({},filtersDefault)
try{
  var savedFilters=JSON.parse(sessionStorage.getItem('choiceFilters'))
  if(savedFilters&&Object.keys(filtersDefault).every(function(k){return typeof savedFilters[k]===typeof filtersDefault[k]}))
    filtersNow=savedFilters
}catch(e){/* Session storage is optional. */}

function todayCount(add){
  var date=new Date().toDateString(),day=wx.getStorageSync('choicesToday')
  if(!day||day.date!==date)day={date:date,count:0}
  if(add){day.count+=add;wx.setStorageSync('choicesToday',day)}
  return day.count
}
function choiceHome(){
  var resume=cur.list.length&&!cur.completed, f=LEARN_FILTER
  var n=resume?cur.list.length:Math.min(roundCount(f.count),CppLearning.select(quiz.QUESTIONS,f).length)
  var title=resume?(state.mode==='study'?lessonName(cur.studyCourse,cur.studyUnit):titleOf()):lessonName(f.course,f.unit),today=todayCount()
  var oral=CppInterview.summary(CppInterviewCards,ORAL_STATE.records||{},'',Date.now())
  return '<div class="daily"><section class="launch"><div class="eyebrow">'+icon(resume?'clock':'calendar')+(resume?'上次练习':'每日练习')+'</div>'+
    '<h1>'+title+'</h1><p>'+(resume?'第 '+(cur.idx+1)+' / '+n+' 题':levelName(f.level)+'<i></i>本轮 '+n+' 题')+'</p>'+
    '<div class="actions"><button class="primary" onclick="startToday()">'+(resume?'继续刷题':'开始刷题')+icon('arrow')+'</button>'+
    '<a href="#learn">'+icon('adjust')+'自选章节</a></div></section>'+
    '<section class="metrics"><div class="goal"><div><h2>今日目标</h2><b>'+today+' <small>/ 20 题</small></b></div>'+
    (today>=20?'<span>已达成</span>':'')+'<i style="--pct:'+Math.min(100,today*5)+'%">'+icon(today>=20?'check':'flag')+'</i></div>'+
    '<div class="totals"><div><span>'+icon('book')+'累计已练</span><b>'+MOCK_ANS+'</b></div><div><span>'+icon('target')+'正确率</span><b>'+(MOCK_ANS?MOCK_ACC+'%':'—')+'</b></div>'+
    '<a href="#wrong"><span>'+icon('review')+'待复习</span><b>'+MOCK_WRONG.length+icon('right')+'</b></a></div></section></div>'+
    '<section id="directory"><div class="dir-top"><h2>选择题库</h2><span id="matchCount" aria-live="polite">'+quiz.QUESTIONS.length+' 题</span>'+
    '<button class="mix" id="mix" disabled onclick="mixRound()">'+icon('shuffle')+'随机练习</button></div>'+
    '<div id="filters"></div><div id="results"><p class="dir-msg" role="status">正在加载题目目录…</p></div></section>'+
    '<div class="more-links"><a href="#interview">面试自测 · '+oral.spoken+' 口述 · '+oral.written+' 手写</a><a href="#coding/basics">手写实战 ↗</a></div>'
}
function loadDirectory(){
  if(state.page!=='home')return
  var version=viewVersion
  ensureTitles().then(function(){
    if(version===viewVersion)showDirectory()
  },function(){
    if(version===viewVersion)document.getElementById('results').innerHTML='<p class="dir-msg">目录暂时无法加载，仍可按章节练习。<button onclick="loadDirectory()">重新加载</button></p>'
  })
}
function ensureTitles(){
  if(window.CHOICE_TITLES)return Promise.resolve()
  if(!directoryRequest)directoryRequest=new Promise(function(resolve,reject){
    var tag=document.createElement('script')
    function finish(){
      clearTimeout(timer);tag.remove()
      if(window.CHOICE_TITLES)resolve()
      else reject(Error('目录加载失败'))
    }
    var timer=setTimeout(finish,12000)
    tag.src='site/titles.js?v=3.9.0'
    tag.onload=tag.onerror=finish
    document.head.appendChild(tag)
  }).finally(function(){directoryRequest=null})
  return directoryRequest
}
function buildDirectory(){
  var topics=new Map()
  chapterList.forEach(function(c){
    CppLearning.select(quiz.QUESTIONS,{course:c.key}).forEach(function(q){
      var unit=CppLearning.unitOf(q.id,c.key)
      var detail=lessonName(c.key,unit)
      if(!topics.has(q.id))topics.set(q.id,[])
      topics.get(q.id).push({course:c.key,unit:unit,label:c.label,detail:detail})
    })
  })
  var names={s:'single',m:'multi',j:'judge'}
  var list=quiz.QUESTIONS.slice().sort(function(a,b){return Number(/^base\d+$/.test(b.id))-Number(/^base\d+$/.test(a.id))})
  directoryRows=list.map(function(q,i){
    var brief=CHOICE_TITLES[q.id]||[],title=brief[1]||q.q||q.id
    var labels=topics.get(q.id)||[]
    var words=labels.map(function(c){return c.label+' '+c.detail}).join(' ')
    return {q:q,no:i+1,kind:names[brief[0]]||q.type,title:title,topics:labels,
      search:[q.id,title,brief[2]||q.code||'',words].join(' ').toLowerCase()}
  })
}
function filterSelect(field,label,items){
  return '<select aria-label="'+label+'" onchange="setFilter(\''+field+'\',this.value)"><option value="">'+label+'</option>'+
    items.map(function(k){return '<option value="'+k[0]+'" '+(filtersNow[field]===k[0]?'selected':'')+'>'+esc(k[1])+'</option>'}).join('')+'</select>'
}
function showFilters(){
  var units=CppLearning.units(filtersNow.course)
  document.getElementById('filters').innerHTML='<label class="find">'+icon('search')+
    '<input type="search" id="query" aria-label="搜索题目" maxlength="100" placeholder="搜索题号、题干或知识点" oninput="if(!event.isComposing)setFilter(\'term\',this.value)" oncompositionend="setFilter(\'term\',this.value)"></label>'+
    filterSelect('course','全部章节',chapterList.map(function(c){return [c.key,c.label]}))+
    (units.length?filterSelect('unit','全部知识点',units):'')+
    filterSelect('level','全部难度',[['1','基础'],['2','进阶'],['3','挑战']])+
    filterSelect('kind','全部题型',[['single','单选题'],['multi','多选题'],['judge','判断题']])+
    filterSelect('status','全部状态',[['fresh','未练习'],['pass','已答对'],['wrong','错题本'],['fav','已收藏']])+
    '<button class="reset" onclick="resetDirectory()">'+icon('reset')+'重置</button>'
  document.getElementById('query').value=filtersNow.term
}
function showDirectory(){
  buildDirectory()
  showFilters()
  drawDirectory()
  if(returnToList){
    returnToList=false
    document.getElementById('directory').scrollIntoView()
  }
}
function setFilter(key,value){
  filtersNow[key]=value;filtersNow.page=1
  if(key==='course'){filtersNow.unit='';showFilters()}
  drawDirectory()
}
function resetDirectory(){
  filtersNow=Object.assign({},filtersDefault)
  showFilters();drawDirectory()
}
function matchingRows(f,s){
  var wrong=new Set(s.wrong),fav=new Set(s.fav)
  var terms=f.term.trim().toLowerCase().replace(/std::/g,'').split(/\s+/)
  return directoryRows.filter(function(row){
    var q=row.q,r=s.records[q.id]
    if(f.kind&&row.kind!==f.kind||f.level&&q.level!==Number(f.level))return false
    if(f.course&&!row.topics.some(function(c){return c.course===f.course&&(!f.unit||c.unit===f.unit)}))return false
    if(f.status==='pass'&&(!r||!r.last)||f.status==='fresh'&&r||f.status==='wrong'&&!wrong.has(q.id)||f.status==='fav'&&!fav.has(q.id))return false
    return terms.every(function(t){return /^#?\d+$/.test(t)?row.no===Number(t.replace('#','')):row.search.includes(t)})
  })
}
function drawDirectory(){
  var f=filtersNow,s=WebStore.getStats(),fav=new Set(s.fav)
  matches=matchingRows(f,s)
  var total=matches.length,pages=Math.ceil(total/directoryPageSize)
  f.page=Math.max(1,Math.min(Math.floor(f.page)||1,pages))
  try{sessionStorage.setItem('choiceFilters',JSON.stringify(f))}catch(e){}
  document.getElementById('matchCount').textContent=total+' 题'
  var mix=document.getElementById('mix')
  mix.disabled=!total
  mix.innerHTML=icon('shuffle')+(total?'随机练 '+Math.min(total,10)+' 题':'随机练习')
  var start=(f.page-1)*directoryPageSize
  var h='<div class="dir-grid dir-label"><span>状态</span><span>题目</span><span>章节</span><span>题型</span><span>难度</span><span>收藏</span></div>'
  matches.slice(start,start+directoryPageSize).forEach(function(row,index){
    var i=index+start,q=row.q,r=s.records[q.id]
    var topic=row.topics.find(function(c){return c.course===f.course})||row.topics[0]
    var badge=!r?'未练习':r.last?'已答对':'上次答错'
    h+='<div class="dir-row"><button class="dir-grid" onclick="fromRow('+i+')">'+
      '<span class="status '+(!r?'':r.last?'passed':'missed')+'" title="'+badge+'" aria-label="'+badge+'">'+(r?icon(r.last?'check':'cross'):'')+'</span>'+
      '<span class="dir-title"><em>'+row.no+'.</em><span>'+esc(row.title)+'</span></span><span class="dir-topic">'+(topic?topic.label:'其他')+'</span>'+
      '<span>'+(TYPE_NAME[row.kind]||'选择题')+'</span><span class="tier tier-'+q.level+'">'+LEVEL_NAME[q.level]+'</span></button>'+
      '<button class="save-star" aria-label="收藏第 '+row.no+' 题" aria-pressed="'+fav.has(q.id)+'" onclick="starRow('+i+')">'+icon('star')+'</button></div>'
  })
  if(pages>1){
    h+='<div class="pager"><button '+(f.page===1?'disabled':'')+' onclick="changeDirPage(-1)">上一页</button>'+
      '<label><input aria-label="页码" type="number" min="1" max="'+pages+'" value="'+f.page+'" onchange="changeDirPage(Number(this.value)-filtersNow.page)"> / '+pages+' 页</label>'+
      '<button '+(f.page===pages?'disabled':'')+' onclick="changeDirPage(1)">下一页</button></div>'
  }
  document.getElementById('results').innerHTML=total?h:'<p class="dir-msg">没有匹配的题目。<button onclick="resetDirectory()">清空筛选</button></p>'
}
function changeDirPage(delta){
  filtersNow.page+=delta
  drawDirectory()
  document.getElementById('directory').scrollIntoView()
}
function starRow(i){
  WebStore.toggleFav(matches[i].q.id)
  drawDirectory()
}
function replaceRound(){
  return !cur.list.length||cur.completed||(!Object.keys(cur.answers).length&&!cur.idx)||
    window.confirm('当前练习还没完成。已答记录会保留，开始新练习将替换本轮进度。继续吗？')
}
function choiceRound(mode,list,directory){
  if(!list.length||!replaceRound())return
  cur={list:list,idx:0,answers:{},startedAt:Date.now(),completed:false,directory:directory}
  state.mode=mode;state.cat='';state.page='practice'
  render()
}
function fromRow(index){
  choiceRound('directory',matches.slice(index,index+10).map(function(row){return row.q}),{filters:Object.assign({},filtersNow)})
}
function mixRound(){
  var pool=shuffle(matches.map(function(row){return row.q}))
  choiceRound('directory',CppLearning.studyRound(pool,10,PREVIEW_DONE),{filters:Object.assign({},filtersNow),random:true})
}
function moreChoices(){
  var version=viewVersion,dir=cur.directory||{filters:filtersNow}
  ensureTitles().then(function(){
    if(version!==viewVersion)return
    buildDirectory()
    var rows=matchingRows(dir.filters,WebStore.getStats())
    var seen=new Set(cur.list.map(function(q){return q.id}))
    var remaining=rows.filter(function(r){return !seen.has(r.q.id)})
    if(!remaining.length){
      if(!rows.length){flash('这组已练完，试试其他筛选');return}
      remaining=rows
    }
    if(dir.random)remaining=shuffle(remaining)
    else{
      var last=directoryRows.find(function(r){return r.q.id===cur.list[cur.list.length-1].id})
      if(last)remaining.sort(function(a,b){return Number(a.no<=last.no)-Number(b.no<=last.no)})
    }
    choiceRound('directory',CppLearning.studyRound(remaining.map(function(r){return r.q}),10,PREVIEW_DONE),dir)
  },function(){if(version===viewVersion)flash('目录加载失败，请重试')})
}
function retryErrors(){
  var dir=['directory','retry'].includes(state.mode)?cur.directory:undefined
  choiceRound('retry',cur.list.filter(function(q){return !cur.answers[q.id]||!cur.answers[q.id].right}),dir)
}
function continueAfterRetry(){
  if(cur.directory)moreChoices()
  else startToday()
}

/* Auto advance applies only to a newly submitted, correct answer. */
var autoTimer=null
function cancelAuto(){
  if(autoTimer!==null)clearTimeout(autoTimer)
  autoTimer=null
  if(document.querySelector){
    var button=document.querySelector('.auto-running')
    if(button){button.classList.remove('auto-running');button.textContent='下一题'}
  }
}
function toggleAuto(on){
  cancelAuto()
  wx.setStorageSync('autoNext',on)
}
function afterAnswer(a){
  render()
  revealFeedback()
  if(!a.right||state.page!=='practice'||document.hidden||!wx.getStorageSync('autoNext')||
    cur.idx===cur.list.length-1||cur.answers[cur.list[cur.idx+1].id])return
  var version=viewVersion,button=document.querySelector&&document.querySelector('.quiz-controls .primary')
  if(button){button.classList.add('auto-running');button.textContent='即将下一题'}
  autoTimer=setTimeout(function(){
    if(autoTimer===null||viewVersion!==version||document.hidden||state.page!=='practice')return
    autoTimer=null;next()
  },1800)
}
document.addEventListener('visibilitychange',cancelAuto)
document.addEventListener('pointerdown',function(e){
  if(autoTimer!==null&&!e.target.closest('.quiz-controls .primary'))cancelAuto()
})
window.addEventListener('pagehide',cancelAuto)
document.addEventListener('keydown',function(e){if(e.key==='Escape')cancelAuto()})
function practiceStrip(){
  var answered=0,streak=0
  cur.list.forEach(function(q){if(cur.answers[q.id]&&cur.answers[q.id].answered)answered++})
  for(var i=cur.idx;i>=0;i--){
    var a=cur.answers[cur.list[i].id]
    if(i===cur.idx&&(!a||!a.answered))continue
    if(!a||!a.right)break
    streak++
  }
  return '<div class="pace"><span>已答 '+answered+' / '+cur.list.length+'</span>'+
    (streak>1?'<b>'+streak+' 连对</b>':'')+
    '<label><input type="checkbox" role="switch" onchange="toggleAuto(this.checked)" '+(wx.getStorageSync('autoNext')?'checked':'')+'>答对自动下一题</label></div>'+
    '<div class="pace-track"><i style="width:'+100*answered/cur.list.length+'%"></i></div>'
}
function errorDetails(q,a){
  if(a.right||!a.picked.length||q.type!=='multi')return ''
  var missing=q.ans.filter(function(n){return !a.picked.includes(n)})
  var extra=a.picked.filter(function(n){return !q.ans.includes(n)})
  return '<div class="miss-detail">'+[missing.length?'漏选 '+letters(missing):'',extra.length?'误选 '+letters(extra):''].filter(Boolean).join(' · ')+'</div>'
}
function reviewBatch(){
  var ids=state.tab==='wrong'?MOCK_WRONG:MOCK_FAV
  var pool=ids.map(function(i){return quiz.QUESTIONS[i]})
  if(state.tab==='fav')pool=CppLearning.studyRound(pool,10,PREVIEW_DONE)
  choiceRound(state.tab,pool.slice(0,10))
}
