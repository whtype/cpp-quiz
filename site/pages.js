var quiz = window.CppQuizData || module.exports
var adapter = CppAdapter
var LETTERS = ['A','B','C','D','E','F','G','H']
var TYPE_NAME = { single:'单选题', multi:'多选题', judge:'判断题' }
var LEVEL_NAME = { 1:'基础', 2:'进阶', 3:'挑战' }
var CAT_NAME = {}
quiz.CATEGORIES.forEach(function (c) { CAT_NAME[c.key] = c.name })

/* Browser statistics are populated by web-runtime.js. */
var ONLINE = 0
var MOCK_WRONG = []
var MOCK_FAV = []
var MOCK_ANS = 0
var MOCK_ACC = 0

var state = { page: 'home', mode: 'seq', cat: '', tab: 'wrong', openIdx: -1, log: '', logTone: 'dim', loading: false, srcOn: {} }

var MODE_LABEL = { directory:'题库练习', retry:'本轮错题重练', study: 'C++ 刷题', seq: '顺序练习', random: '随机练习', exam: '模拟考试', wrong: '错题重练', fav: '收藏练习' }
var CAT_SHORT = { syntax: '语法', algo: '算法', interview: '面试', modern: '新特性' }

/* 标题：从分类进来要能看出在练哪一类，否则每个入口都写「顺序练习」会误导 */
function titleOf() {
  var t = MODE_LABEL[state.mode] || '练习'
  if(state.mode === 'study' && cur.studyCourse) return lessonName(cur.studyCourse,cur.studyUnit) + ' · 练习'
  if (state.cat && state.mode !== 'exam') t = (CAT_SHORT[state.cat] || '') + ' · ' + t
  return t
}

/* -------- 答题状态 -------- */
var cur = { list: [], idx: 0, answers: {}, resumed: false }

function shuffle(a) {
  a = a.slice()
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t
  }
  return a
}

function startPractice(mode, cat, count) {
  cat = cat || ''
  var pool = cat ? quiz.QUESTIONS.filter(function (q) { return q.cat === cat }) : quiz.QUESTIONS
  if (!pool.length) { flash('暂无可练习的题目'); return }
  var list
  if (mode === 'exam') list = CppLearning.exam(pool,20)
  else if (mode === 'random') list = shuffle(pool).slice(0, count === 0 ? pool.length : (count || 20))
  else if (mode === 'wrong') list = MOCK_WRONG.map(function (i) { return quiz.QUESTIONS[i] }).filter(Boolean)
  else if (mode === 'fav') list = MOCK_FAV.map(function (i) { return quiz.QUESTIONS[i] }).filter(Boolean)
  else list = count > 0 ? pool.slice(0, count) : pool.slice()
  if(!list.length){flash('暂无可练习的题目');return}
  if(!replaceRound())return
  cur.list=list
  state.mode = mode; state.cat = cat
  cur.studyUnit='';cur.studyCount=0;cur.studyLevel=0;cur.studyCourse='';cur.startedAt=Date.now();cur.finishedAt=0
  cur.idx = 0; cur.answers = {}; cur.resumed = false; cur.completed = false
  state.page = mode === 'exam' ? 'exam' : 'practice'
  render()
}

/* -------- 渲染 -------- */
var viewVersion=0
function pageQuestions(){
  if(state.page==='practice'||state.page==='exam'){
    var offset=Math.floor(cur.idx/50)*50
    return cur.list.slice(offset,offset+50)
  }
  if(state.page==='result')return cur.list
  if(state.page==='wrong')return reviewSlice()
  return []
}
function render() {
  cancelAuto()
  var el = document.getElementById('screen')
  var version=++viewVersion
  var waiting=state.page==='coding'?loadLabs():state.page==='interview'?loadOralRound():QuizLoader.ensure(pageQuestions())
  state.loading=!!waiting
  if(waiting){
    mountPage(el,'<section class="bank-message" role="status">正在加载题目…</section>')
    waiting.then(function(){
      if(version===viewVersion)render()
    },function(){
      if(version===viewVersion)el.innerHTML='<section class="bank-message" role="alert">暂时无法加载题目，请检查网络。<button class="btn" onclick="render()">重新加载</button><a href="#home">返回首页</a></section>'
    })
    return
  }
  var html = ''
  var fn = { home: vHome, coding:vLab, learn: vLearn, interview: vInterview, practice: vPractice, exam: vPractice, result: vResult, wrong: vWrong, import: vImport, books: vBooks }[state.page]
  html = fn ? fn() : vHome()
  mountPage(el, html)
}

function go(p) {
  if(p==='interview'){openInterview();return}
  if(p==='wrong')state.tab='wrong'
  if (p === 'practice' || p === 'exam') { startPractice(p === 'exam' ? 'exam' : 'seq'); return }
  closeBook()
  state.page = p; state.openIdx = -1
  render()
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/* ---------------- 首页 ---------------- */
function vHome() { return vSimpleHome() }

/* ---------------- 答题页 ---------------- */
// Tokenize raw text before escaping. Insert only known classes into the markup.
function codeBlock(code) {
  if (!code) return ''
  var token=/\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:int|bool|const|static|char|void|auto|return|class|struct|unsigned|long|float|double|template|typename|if|for|else|while|try|throw|catch|noexcept|nullptr|true|false|new|delete|virtual|public|private|protected|using|override|constexpr)\b|\b\d+\b|[^]/g
  var lines=code.split(/\r?\n/).map(function(line){
    var html=line.replace(token,function(t){
      var kind=t.startsWith('//')?'comment':/^["']/.test(t)?'literal':/^\d/.test(t)?'number':t.length>1?'keyword':''
      return kind?'<span class="'+kind+'">'+esc(t)+'</span>':esc(t)
    })
    return '<span class="code-line">'+(html||' ')+'</span>'
  })
  return '<div class="snippet"><span class="lang">C++</span><pre><code>'+lines.join('\n')+'</code></pre></div>'
}
function letters(indices){return indices.map(function(n){return LETTERS[n]}).join('、')||'未作答'}
function optionsView(q,a,revealed,review){
  var h='<div class="answers '+(q.type==='multi'?'multi':'')+'">'
  q.options.forEach(function(o,i){
    var chosen=a.picked.indexOf(i)>=0
    var mark=revealed?(q.ans.indexOf(i)>=0?'right':chosen?'wrong':''):chosen?'picked':''
    var tag=review?'div':'button'
    h+='<'+tag+' class="answer '+mark+'" '+(review?'':('aria-pressed="'+chosen+'" '+(revealed?'disabled':'onclick="pick('+i+')"')))+'>'+
      '<span class="letter">'+LETTERS[i]+'</span><span class="choice-text">'+esc(o)+'</span>'
    if(mark)h+='<span class="verdict">'+(mark==='right'&&!chosen&&a.picked.length&&q.type==='multi'?'漏选':'')+icon(mark==='wrong'?'cross':'check')+'</span>'
    h+='</'+tag+'>'
  })
  return h+'</div>'
}
function explanation(q,a){
  if(!a)return '<section class="solution"><div class="summary-line">正确答案 <strong>'+letters(q.ans)+'</strong></div><p>'+esc(q.exp)+'</p></section>'
  var h='<section class="solution '+(a.right?'positive':'negative')+'" role="status"><div class="summary-line">'+
    '<b>'+(!a.picked.length?'未作答':a.right?'答对了':'答错了')+'</b><span>正确答案 <strong>'+letters(q.ans)+'</strong></span>'+
    (!a.right&&a.picked.length?'<span>你的选择 <strong>'+letters(a.picked)+'</strong></span>':'')+'</div>'
  var detail=esc(q.exp)
  if(/^(pick|fill)[a-z]+\d{3}$/.test(q.id))detail=detail.replace(/。([A-H]) 项/g,'。\n$1 项')
  h+=errorDetails(q,a)+'<p>'+detail+'</p>'
  if(q.followUp)h+='<details class="followup" ontoggle="if(this.open)cancelAuto()"><summary class="followup-title">延伸理解（选看）</summary>'+esc(q.followUp)+'</details>'
  if(q.reference && /^https:\/\//.test(q.reference.url))h+='<a class="reference-link" target="_blank" rel="noopener noreferrer" href="'+esc(q.reference.url).replace(/"/g,'&quot;')+'">参考资料 · '+esc(q.reference.title)+' ↗</a>'
  if(q.source)h+='<small>'+esc(q.source)+'</small>'
  return h+'</section>'
}
function standardNote(q){
  var match=q.q.match(/（C\+\+17，已包含(?:所需头文件|头文件并使用 std 命名空间)）$/)
  return match?match[0]:''
}
function reviewTitle(q,open){
  return open?q.q:q.q.replace(standardNote(q),'')
}
function vPractice(){
  var exam=state.mode==='exam',q=cur.list[cur.idx]
  if(!q)return vHome()
  var a=cur.answers[q.id]||{picked:[],answered:false}
  var revealed=!exam&&a.answered, fav=WebStore.isFav(q.id)
  var last=cur.idx===cur.list.length-1, multi=q.type==='multi'&&!a.answered
  var h='<article class="quiz-main"><div class="quiz-top"><div class="quiz-heading">'+
    '<button onclick="backToSetup()">'+icon('back')+(state.mode==='study'?'选题':'返回')+'</button>'+
    '<b>'+titleOf()+'</b><button aria-label="收藏本题" aria-pressed="'+fav+'" onclick="toggleFav()">'+icon('star')+(fav?'已收藏':'收藏')+'</button></div>'
  if(!exam)h+=practiceStrip()
  h+='</div><div class="question-info"><strong>'+(cur.idx+1)+' <small>/ '+cur.list.length+'</small></strong>'+
    '<span class="kind">'+TYPE_NAME[q.type]+'</span><span class="difficulty tier tier-'+q.level+'">'+LEVEL_NAME[q.level]+'</span>'+
    '<span class="elapsed">'+icon('clock')+'<span class="qm-timer">'+webTime()+'</span></span></div>'
  var standard=standardNote(q)
  h+='<h1 class="prompt">'+esc(standard?q.q.slice(0,-standard.length):q.q)+'</h1>'
  if(standard)h+='<p class="snippet-note">'+esc(standard.slice(1,-1).replace('，',' · '))+'</p>'
  h+=codeBlock(q.code)
  if(multi)h+='<p class="multi-help">可选多个答案，选好后确认作答。</p>'
  h+=optionsView(q,a,revealed,false)
  if(revealed)h+=explanation(q,a)
  h+='<div class="quiz-controls"><button class="previous" '+(cur.idx?'':'disabled')+' onclick="prev()">上一题</button>'+
    '<button class="sheet-link" onclick="showSheet()">'+icon('arrays')+'答题卡</button>'
  if(multi&&a.picked.length)h+='<button class="primary" onclick="submitMulti()">确认作答</button>'
  else h+='<button class="primary" onclick="advance()">'+(last?'交卷':a.answered?'下一题':'跳过')+'</button>'
  return h+'</div></article>'+answerSheet(false)
}
function backToSetup(){
  if(state.mode==='directory'||state.mode==='retry'&&cur.directory){
    if(cur.directory)filtersNow=Object.assign({},cur.directory.filters)
    returnToList=true
  }
  if(state.mode==='study'){
    LEARN_FILTER={course:cur.studyCourse,unit:cur.studyUnit||'',level:cur.studyLevel,count:roundCount(cur.studyCount)}
    go('learn')
  }else if(state.mode==='fav'){state.page='wrong';state.tab='fav';render()}
  else go(state.mode==='wrong'?'wrong':'home')
}
function advance(){
  if(cur.idx===cur.list.length-1){
    var missing=cur.list.filter(function(q){return !cur.answers[q.id]||!cur.answers[q.id].answered})
    if(missing.length&&!window.confirm('还有 '+missing.length+' 题未答，交卷后将计为错题。确定交卷吗？'))return
  }
  next()
}
function revealFeedback(){
  if(state.mode==='exam'||!document.querySelector)return
  var box=document.querySelector('.solution')
  if(box&&box.getBoundingClientRect().bottom>window.innerHeight-80)box.scrollIntoView({block:'nearest'})
}

function restartNow() {
  cur.startedAt=Date.now();cur.finishedAt=0
  cur.idx = 0; cur.answers = {}; cur.resumed = false; cur.completed = false
  render()
}

function pick(i) {
  var q = cur.list[cur.idx]
  if (!q || i<0 || i>=q.options.length) return
  var a = cur.answers[q.id] || { picked: [], answered: false }
  if (a.answered && state.page !== 'exam') return
  if (q.type === 'multi') {
    var p = a.picked.indexOf(i)
    if (p >= 0) a.picked.splice(p, 1); else a.picked.push(i)
    a.answered = false
    cur.answers[q.id] = a; render(); return
  }
  a.picked = [i]; a.answered = true
  a.right = a.picked.slice().sort().join() === q.ans.slice().sort().join()
  cur.answers[q.id] = a
  afterAnswer(a)
}

function submitMulti() {
  var q = cur.list[cur.idx]
  var a = cur.answers[q.id]
  if (!a || !a.picked.length || a.answered) return
  a.answered = true
  a.right = a.picked.slice().sort().join() === q.ans.slice().sort().join()
  afterAnswer(a)
}

function prev() {
  if (cur.idx === 0) return
  cur.idx--; render()
}

function next() {
  /* v2.6：未作答不再拦着，直接前进（跳过的题最后按错算） */
  if (cur.idx >= cur.list.length - 1) { cur.completed = true; cur.finishedAt=Date.now(); state.onlyErrors=false; state.openIdx=-1; state.page = 'result'; render(); return }
  cur.idx++; render()
}



var flashT = null
function flash(msg) {
  var el = document.getElementById('flash')
  if (!el) {
    el = document.createElement('div')
    el.id = 'flash'
    el.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(27,25,23,.86);'
      + 'color:#fff;font-size:13px;padding:10px 18px;border-radius:10px;z-index:99;transition:opacity .2s;pointer-events:none'
    document.body.appendChild(el)
  }
  el.textContent = msg
  el.style.opacity = '1'
  clearTimeout(flashT)
  flashT = setTimeout(function () { el.style.opacity = '0' }, 1100)
}

/* ---------------- 书架 ---------------- */
function vBooks() {
  var B = window.BOOK_DATA
  var h = ''
  h += '<div class="nav"><div class="nav-back" onclick="go(\'home\')">‹</div><div class="nav-title">书架</div>'
  h += '<button class="nav-act" onclick="copyBooks()">复制书单</button></div>'
  h += '<div class="head"><div class="kicker">Reading List</div><div class="h1 serif">C++ 书单</div>'
  h += '<div class="head-d">题做累了就看书。橙色书脊的能直接打开，灰色的需要自己买。</div></div>'

  h += '<div class="hint"><div class="hint-t">点任意一本书 → 弹出详情。橙色那 6 本可直接「在线阅读 PDF / 打开官网」；'
    + '灰色那 6 本是仍在售的版权书，只给书目，可以复制书名去搜。</div></div>'

  var groups = [{ k: 'free', t: '免 费 可 读', s: '作者授权 / 公开文档' }, { k: 'classic', t: '经 典 必 读', s: '需自行购买 / 借阅' }]
  groups.forEach(function (g) {
    var list = B.BOOKS.filter(function (b) { return b.group === g.k })
    h += '<div class="sec"><span class="t">' + g.t + '</span><span class="s">' + g.s + '</span></div>'
    h += '<div class="shelf">'
    list.forEach(function (b) {
      h += '<div class="bk ' + (g.k === 'free' ? 'free' : '') + '" onclick="openBook(\'' + b.id + '\')">'
      h += '<div class="bk-spine"></div><div class="bk-body">'
      h += '<div class="bk-t">' + b.title + '</div>'
      h += '<div class="bk-en">' + b.en + '</div>'
      h += '<div class="bk-meta">' + b.author + '<span class="dot">·</span>' + b.level + '</div>'
      h += '<div class="bk-desc">' + b.desc + '</div>'
      h += '<div class="bk-why"><span class="why-k">为什么读</span><span class="why-v">' + b.why + '</span></div>'
      h += '<div class="bk-foot"><span class="lic">' + (b.lic || b.note || '') + '</span>'
      h += '<span class="act ' + (g.k === 'free' ? '' : 'gray') + '">'
        + (g.k === 'free' ? '点开看书 →' : '怎么拿到 →') + '</span></div>'
      h += '</div></div>'
    })
    h += '</div>'
  })

  h += '<div class="note">本页不收任何书籍文件。橙色那组是作者或基金会免费授权发布的（欧长坤《现代 C++ 教程》采用 CC BY-NC-ND 4.0），'
    + '点开是作者官网的原始 PDF；灰色那组是仍在售的版权书，只给书目信息，建议购买或到图书馆借阅。</div>'
  return h
}

/* ---------------- 图书详情浮层 ---------------- */
function findBook(id) {
  var B = window.BOOK_DATA
  if (!B) return null
  for (var i = 0; i < B.BOOKS.length; i++) if (B.BOOKS[i].id === id) return B.BOOKS[i]
  return null
}

function fallbackCopy(s, done) {
  var ta = document.createElement('textarea')
  ta.value = s
  ta.style.position = 'fixed'
  ta.style.top = '-999px'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  var ok = false
  try { ok = document.execCommand('copy') } catch (e) { ok = false }
  document.body.removeChild(ta)
  if (ok) done(); else flash('复制失败，请手动选中链接')
}

function copyText(s, msg) {
  var done = function () { flash(msg || '已复制') }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(s).then(done, function () { fallbackCopy(s, done) })
  } else {
    fallbackCopy(s, done)
  }
}

function openBook(id) {
  var b = findBook(id)
  if (!b) return
  var free = b.group === 'free'
  var h = '<div class="sp-handle"></div>'
  h += '<div class="sp-kick">' + (free ? '免费可读' : '经典必读') + '</div>'
  h += '<div class="sp-t">' + b.title + '</div>'
  h += '<div class="sp-en">' + b.en + '</div>'
  h += '<div class="sp-meta">' + b.author + ' · ' + b.year + ' · ' + b.level + '</div>'
  h += '<div class="sp-line"></div>'
  h += '<div class="sp-d">' + b.desc + '</div>'
  h += '<div class="sp-why"><span class="k">为什么读</span><span class="v">' + b.why + '</span></div>'
  if (free) {
    h += '<div class="sp-lic">' + (b.lic || '') + (b.size ? ' · ' + b.size : '') + '</div>'
    h += '<div class="sp-btns">'
    h += '<a class="sp-btn" href="' + b.url + '" target="_blank" rel="noopener">'
      + (b.action === 'pdf' ? '在线阅读 PDF ↗' : '打开官方文档 ↗') + '</a>'
    h += '<button class="sp-btn ghost" onclick="copyText(\'' + b.url + '\',\'链接已复制，去浏览器粘贴\')">复制链接</button>'
    h += '<button class="sp-btn plain" onclick="closeBook()">关闭</button>'
    h += '</div>'
  } else {
    h += '<div class="sp-lic">' + (b.note || '') + '</div>'
    h += '<div class="sp-d" style="margin-top:12px;color:var(--ink3);font-size:11.5px">'
      + '这本是仍在售的版权书，本页只给书目信息，不提供电子版。</div>'
    h += '<div class="sp-btns">'
    h += '<button class="sp-btn" onclick="copyText(\'' + (b.title + ' ' + (b.en || '')).replace(/'/g, '') + '\',\'书名已复制\')">复制书名去搜</button>'
    h += '<button class="sp-btn plain" onclick="closeBook()">关闭</button>'
    h += '</div>'
  }
  showPane(h)
}

/* 通用：往底部浮层里塞内容并滑出 */
function showPane(h) {
  var pane = document.getElementById('spane')
  var wrap = document.getElementById('sheetwrap')
  wrap.classList.remove('on')
  pane.innerHTML = h
  pane.scrollTop = 0
  if (document.documentElement.className.indexOf('still') >= 0) {
    wrap.classList.add('on')
    return
  }
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { wrap.classList.add('on') })
  })
}

function closeBook() {
  var wrap = document.getElementById('sheetwrap')
  if (!wrap) return
  wrap.classList.remove('on')
  setTimeout(function () {
    if (!wrap.classList.contains('on')) document.getElementById('spane').innerHTML = ''
  }, 300)
}

function toggleItem(i) {
  state.openIdx = state.openIdx === i ? -1 : i
  render()
}

/* ---------------- 错题本 ---------------- */
var reviewPage=0,reviewSize=15
function reviewSlice(){
  var ids=state.tab==='wrong'?MOCK_WRONG:MOCK_FAV
  reviewPage=Math.max(0,Math.min(reviewPage,Math.ceil(ids.length/reviewSize)-1))
  return ids.slice(reviewPage*reviewSize,(reviewPage+1)*reviewSize).map(function(i){return quiz.QUESTIONS[i]})
}
function turnReview(delta){
  reviewPage+=delta;state.openIdx=-1;render();window.scrollTo(0,0)
}
function vWrong(){
  var wrong=state.tab==='wrong',list=reviewSlice(),stats=WebStore.getStats()
  var total=(wrong?MOCK_WRONG:MOCK_FAV).length,pages=Math.ceil(total/reviewSize)
  var h='<div class="review-switch"><a href="#wrong" aria-current="'+wrong+'">错题本 <small>'+MOCK_WRONG.length+'</small></a>'+
    '<a href="#fav" aria-current="'+!wrong+'">我的收藏 <small>'+MOCK_FAV.length+'</small></a></div>'
  if(!total)return h+'<div class="dir-msg"><div class="empty-art">'+icon(wrong?'check':'star')+'</div><strong>'+(wrong?'还没有错题，继续保持':'还没有收藏，点击题目旁的星标即可收藏')+'</strong><a class="btn" href="#home">去题库练习</a></div>'
  h+='<div class="batch"><div>'+(wrong?'优先重练错得最多的题，答对后自动移出。':'优先练习做得少的收藏题。')+'</div>'+
    '<button class="btn" onclick="reviewBatch()">'+(wrong?'重练错题':'练习收藏')+' · '+Math.min(10,total)+' 题</button></div><div class="items">'
  list.forEach(function(q,n){
    var i=n+reviewPage*reviewSize,open=state.openIdx===i
    var pick=wrong&&stats.records[q.id]&&stats.records[q.id].wrongPick
    var answer=Array.isArray(pick)?{picked:pick,right:false}:null
    h+='<div class="it '+(open?'open':'')+'"><button class="it-head" aria-expanded="'+open+'" onclick="toggleItem('+i+')">'+
      '<span class="it-no">'+(i+1)+'</span><span class="it-q">'+esc(reviewTitle(q,open))+'</span><span>'+(open?'−':'+')+'</span></button>'+
      '<div class="review-tags">'+TYPE_NAME[q.type]+' · '+LEVEL_NAME[q.level]+
      (wrong?' <span class="bad">错 '+(stats.wrongCount[q.id]||1)+' 次</span>':'')+'</div>'
    if(open)h+='<div class="it-body">'+codeBlock(q.code)+optionsView(q,answer||{picked:[]},true,true)+explanation(q,answer)+
      '<button class="it-rm" onclick="removeReview('+i+')">'+(wrong?'已掌握，移出错题本':'取消收藏')+'</button></div>'
    h+='</div>'
  })
  h+='</div>'
  if(pages>1)h+='<div class="pager"><button '+(reviewPage?'':'disabled')+' onclick="turnReview(-1)">上一页</button>'+
    (reviewPage+1)+' / '+pages+'<button '+(reviewPage+1===pages?'disabled':'')+' onclick="turnReview(1)">下一页</button></div>'
  return h
}

/* ---------------- 导入 ---------------- */
var SAMPLE = '1. 下列关于虚函数表的说法，正确的是？\nA. 每个类都有一张虚函数表\nB. 含有虚函数的类才有虚函数表，对象中存放 vptr\nC. 虚函数表在栈上分配\nD. 虚函数表每个对象一份\n答案：B\n解析：只有含虚函数的类才有 vtable，对象内只存一个指针 vptr。\n\n2. 下列哪些属于稳定排序？\nA. 归并排序\nB. 冒泡排序\nC. 快速排序\nD. 简单选择排序\n【答案】A,B'

function vImport() {
  var h = ''
  h += '<div class="nav"><div class="nav-back" onclick="go(\'home\')">‹</div><div class="nav-title">导入</div></div>'
  h += '<div class="head"><div class="kicker">Import</div><div class="h1 serif">粘贴导入</div>'
  h += '<div class="head-d">粘贴题目、选项和答案，预览后导入当前浏览器。</div></div>'

  h += '<div class="ta-card"><textarea class="ta" id="ta" placeholder="在此粘贴，支持一次多题：&#10;&#10;1. 题干……&#10;A. 选项 A&#10;B. 选项 B&#10;C. 选项 C&#10;D. 选项 D&#10;答案：B&#10;解析：……">' + esc(window.TA_TEXT || '') + '</textarea>'
  h += '<div class="ta-foot"><span class="ta-op" onclick="fillSample()">填入示例</span>'
    + '<span class="ta-op dim" onclick="clearTa()">清空</span></div></div>'

  h += '<div class="pick"><span class="pick-k">归入分类</span><span class="pick-v">C++ 语法基础</span></div>'
  h += '<button class="btn" onclick="doParse()">解析预览</button>'

  var list = window.PARSE_LIST || []
  if (list.length) {
    h += '<div class="sec"><span class="t">识 别 结 果</span><span class="s">' + list.length + ' 题可导入</span></div>'
    list.slice(0, 3).forEach(function (q, i) {
      h += '<div style="background:#fff;border-radius:12px;padding:15px;margin-bottom:8px;border:1px solid var(--line)">'
      h += '<div style="display:flex;justify-content:space-between;margin-bottom:8px">'
      h += '<span class="tag">' + (q.type === 'multi' ? '多选' : (q.type === 'judge' ? '判断' : '单选')) + '</span>'
      h += '<span style="font-size:10.5px;color:var(--ink4)">第 ' + (i + 1) + ' 题</span></div>'
      h += '<div style="font-size:13.5px;line-height:1.7;margin-bottom:7px">' + esc(q.q) + '</div>'
      q.options.forEach(function (o, k) {
        var isAns = q.ans.indexOf(k) >= 0
        h += '<div style="display:flex;padding:2px 0"><span class="serif" style="width:20px;flex-shrink:0;font-size:12.5px;color:'
          + (isAns ? 'var(--ok)' : 'var(--ink3)') + '">' + LETTERS[k] + '</span>'
        h += '<span style="flex:1;font-size:12.5px;color:var(--ink2)">' + esc(o) + '</span></div>'
      })
      h += '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line2);font-size:11.5px;color:var(--ink3)">'
        + '正确答案 <b class="serif" style="color:var(--ok);font-size:13px;margin-left:4px">'
        + q.ans.map(function (n) { return LETTERS[n] }).join('、') + '</b></div>'
      h += '</div>'
    })
    h += '<div style="margin-top:10px"><button class="btn" onclick="importWeb()">导入 ' + list.length + ' 题</button></div>'
  }

  h += '<div class="sec"><span class="t">支 持 写 法</span></div><div class="fmt">'
  ;[['选项', 'A. ｜ A、 ｜ A) ｜（A） ｜ A: 都行'],
    ['答案', '答案：B ｜【答案】A,B ｜ 正确答案：C'],
    ['多选', '写 A,B 或 A、B、D，自动判成多选'],
    ['判断', '选项是「正确 / 错误」时自动判成判断'],
    ['解析', '以「解析：」开头，可以没有'],
    ['题号', '1. ｜ 1、 ｜ 第 1 题，也可以不写']].forEach(function (r) {
    h += '<div class="f"><span class="f-k">' + r[0] + '</span><span class="f-v">' + r[1] + '</span></div>'
  })
  h += '</div><div class="pb"></div>'
  return h
}

function fillSample() {
  window.TA_TEXT = SAMPLE
  render()
  doParse()
}

function clearTa() {
  window.TA_TEXT = ''
  window.PARSE_LIST = null
  render()
}

function doParse() {
  var ta = document.getElementById('ta')
  var txt = ta ? ta.value : (window.TA_TEXT || '')
  window.TA_TEXT = txt
  if (!txt.trim()) { flash('先粘贴题目'); return }
  var r = adapter.parseText(txt, 'syntax', [])
  if (!r.converted) { flash('没识别到题目'); return }
  window.PARSE_LIST = r.list
  render()
  flash('识别 ' + r.converted + ' 题')
}
