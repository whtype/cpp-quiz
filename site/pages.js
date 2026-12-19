var quiz = window.CppQuizData || module.exports
var adapter = CppAdapter
var LETTERS = ['A','B','C','D','E','F','G','H']
var TYPE_NAME = { single:'单选题', multi:'多选题', judge:'判断题' }
var LEVEL_NAME = { 1:'入门', 2:'进阶', 3:'拔高' }
var CAT_NAME = {}
quiz.CATEGORIES.forEach(function (c) { CAT_NAME[c.key] = c.name })

/* Browser statistics are populated by web-runtime.js. */
var ONLINE = 0
var MOCK_WRONG = []
var MOCK_FAV = []
var MOCK_ANS = 0
var MOCK_ACC = 0

var state = { page: 'home', mode: 'seq', cat: '', tab: 'wrong', openIdx: -1, log: '', logTone: 'dim', loading: false, srcOn: {} }

var MODE_LABEL = { study: 'C++ 刷题', seq: '顺序练习', random: '随机练习', exam: '模拟考试', wrong: '错题重练', fav: '收藏练习' }
var CAT_SHORT = { syntax: '语法', algo: '算法', interview: '面试', modern: '新特性' }

/* 标题：从分类进来要能看出在练哪一类，否则每个入口都写「顺序练习」会误导 */
function titleOf() {
  var t = MODE_LABEL[state.mode] || '练习'
  if(state.mode === 'study' && cur.studyCourse) return CppLearning.courseLabel(cur.studyCourse) + ' · 练习'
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
  cur.list=list
  state.mode = mode; state.cat = cat
  cur.studyLevel=0;cur.studyCourse='';cur.startedAt=Date.now();cur.finishedAt=0
  cur.idx = 0; cur.answers = {}; cur.resumed = false; cur.completed = false
  state.page = mode === 'exam' ? 'exam' : 'practice'
  render()
}

/* -------- 渲染 -------- */
function render() {
  var el = document.getElementById('screen')
  var html = ''
  var fn = { home: vHome, learn: vLearn, interview: vInterview, practice: vPractice, exam: vPractice, bank: vBank, result: vResult, wrong: vWrong, import: vImport, books: vBooks }[state.page]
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
function vPractice() {
  var isExam = state.mode === 'exam'
  var q = cur.list[cur.idx]
  if (!q) return vHome()
  var a = cur.answers[q.id] || { picked: [], answered: false }
  var revealed = !isExam && a.answered
  var pct = Math.round(((cur.idx + 1) / cur.list.length) * 100)

  var cls = q.options.map(function (_, i) {
    if (revealed) return q.ans.indexOf(i) >= 0 ? 'right' : (a.picked.indexOf(i) >= 0 ? 'wrong' : 'dim')
    return a.picked.indexOf(i) >= 0 ? 'picked' : ''
  })

  var h = ''
  h += '<div class="nav"><div class="nav-back" onclick="go(\'home\')">‹</div>'
  h += '<div class="nav-title">' + titleOf() + '</div>'
  h += '<div class="nav-act">逐题练习</div></div>'

  h += '<div class="pline" style="background:linear-gradient(to right, #1B1917 0%, #1B1917 ' + pct + '%, rgba(27,25,23,.07) ' + pct + '%, rgba(27,25,23,.07) 100%)"></div>'

  if (cur.resumed && !isExam) {
    h += '<div class="resume">'
    h += '  <span class="resume-t">接着上次 · 第 ' + (cur.idx + 1) + ' / ' + cur.list.length + ' 题</span>'
    h += '  <span class="resume-x" onclick="restartNow()">重新开始</span>'
    h += '</div>'
  }

  h += '<div class="qmeta">'
  h += '  <span class="qm-i serif">' + (cur.idx + 1) + '<span class="qm-t">/' + cur.list.length + '</span></span>'
  h += '  <span class="qm-dot">·</span>'
  h += '  <span class="qm-t2">' + (TYPE_NAME[q.type] || '') + '</span>'
  h += '  <span class="qm-t2">' + (LEVEL_NAME[q.level] || '') + '</span>'
  if (CAT_SHORT[q.cat]) h += '  <span class="qm-cat">' + CAT_SHORT[q.cat] + '</span>'
  h += '  <span class="qm-timer ' + (isExam ? 'exam' : '') + '">' + webTime() + '</span>'
  h += '</div>'

  h += '<div class="qtext">' + esc(q.q) + '</div>'
  h += '<div class="question-origin">'+esc((state.mode==='study'&&cur.studyCourse?CppLearning.courseLabel(cur.studyCourse):CppLearning.describe(q).labels.join(' / '))+' · '+CppLearning.describe(q).source)+'</div>'
  if (q.code) h += '<div class="code">' + esc(q.code) + '</div>'

  h += '<div class="opts">'
  q.options.forEach(function (o, i) {
    h += '<button type="button" class="opt ' + cls[i] + '" onclick="pick(' + i + ')">'
    h += '  <span class="ok-l">' + LETTERS[i] + '</span>'
    h += '  <span class="ot">' + esc(o) + '</span>'
    if (cls[i] === 'right') h += '<span class="om" style="color:var(--ok)">✓</span>'
    if (cls[i] === 'wrong') h += '<span class="om" style="color:var(--err)">✕</span>'
    h += '</button>'
  })
  h += '</div>'

  if (q.type === 'multi' && !a.answered) h += '<div class="mtip">多选题 · 可选多个，选完点「确认作答」</div>'
  if (q.type === 'multi' && !a.answered) h += '<button class="btn" onclick="submitMulti()">确认作答</button>'

  if (revealed) {
    var right = a.right
    h += '<div class="exp">'
    h += '  <div class="exp-head"><span class="exp-st" style="color:' + (right ? 'var(--ok)' : 'var(--err)') + '">'
      + (right ? '答对了' : '答错了') + '</span>'
    h += '  <span class="exp-ans serif">' + q.ans.map(function (n) { return LETTERS[n] }).join('、') + '</span></div>'
    if (!right) h += '  <div class="exp-you">你选的是 ' + (a.picked.length ? a.picked.map(function (n) { return LETTERS[n] }).join('、') : '未作答') + '</div>'
    h += '  <div class="exp-line"></div>'
    h += '  <div class="exp-t">' + esc(q.exp) + '</div>'
    if(q.followUp) h += '<details class="followup"><summary class="followup-title">延伸理解（选看）</summary><div class="exp-t">'+esc(q.followUp)+'</div></details>'
    if(q.reference && /^https:\/\//.test(q.reference.url)) h += '<a class="reference-link" target="_blank" rel="noopener noreferrer" href="'+esc(q.reference.url).replace(/"/g,'&quot;')+'">参考资料 · '+esc(q.reference.title)+' ↗</a>'
    h += '</div>'
  }

  h += '<div class="pad-b"></div>'

  var last = cur.idx === cur.list.length - 1
  h += '<div class="bb">'
  h += '  <button aria-label="上一题" class="bb-ico ' + (cur.idx === 0 ? 'off' : '') + '" onclick="prev()">‹</button>'
  h += '  <button class="bb-main" onclick="next()">' + (last ? (isExam ? '交卷' : '完成') : (a.answered ? '下一题' : '跳过')) + '</button>'
  h += '  <button aria-label="收藏本题" aria-pressed="'+WebStore.isFav(q.id)+'" class="bb-ico" onclick="toggleFav()">'+(WebStore.isFav(q.id)?'★':'☆')+'</button>'
  h += '</div>'
  return '<div class="quiz-main">'+h+'</div>'+answerSheet()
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
  render()
}

function submitMulti() {
  var q = cur.list[cur.idx]
  var a = cur.answers[q.id]
  if (!a || !a.picked.length || a.answered) return
  a.answered = true
  a.right = a.picked.slice().sort().join() === q.ans.slice().sort().join()
  render()
}

function prev() {
  if (cur.idx === 0) return
  cur.idx--; render()
}

function next() {
  /* v2.6：未作答不再拦着，直接前进（跳过的题最后按错算） */
  if (cur.idx >= cur.list.length - 1) { cur.completed = true; cur.finishedAt=Date.now(); if(state.mode === 'study')cur.list.forEach(function(q){PREVIEW_DONE[q.id]=true}); state.page = 'result'; render(); return }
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
function vWrong() {
  var ids = state.tab === 'wrong' ? MOCK_WRONG : MOCK_FAV
  var list = ids.map(function (i) { return quiz.QUESTIONS[i] }).filter(Boolean)
  var h = ''
  h += '<div class="nav"><div class="nav-back" onclick="go(\'home\')">‹</div><div class="nav-title">复习</div></div>'
  h += '<div class="tabs">'
  h += '<div class="tab ' + (state.tab === 'wrong' ? 'on' : '') + '" onclick="switchTab(\'wrong\')">错题<span class="tab-n">' + MOCK_WRONG.length + '</span></div>'
  h += '<div class="tab ' + (state.tab === 'fav' ? 'on' : '') + '" onclick="switchTab(\'fav\')">收藏<span class="tab-n">' + MOCK_FAV.length + '</span></div>'
  h += '</div>'

  if (!list.length) {
    h += '<div class="empty"><div class="e1">0</div><div class="e2">' + (state.tab==='wrong'?'还没有错题，继续保持':'还没有收藏，答题时点星标即可收藏') + '</div></div>'
    return h
  }

  h += '<div class="sec"><span class="t">题 目</span><span class="s">点开看解析</span></div><div class="items">'
  list.forEach(function (q, i) {
    var open = state.openIdx === i
    h += '<div class="it ' + (open ? 'open' : '') + '" onclick="toggleItem(' + i + ')">'
    h += '<div class="it-head"><span class="it-no" style="color:var(--ink3)">' + (i + 1) + '</span>'
    h += '<span class="it-q">' + esc(q.q) + '</span></div>'
    h += '<div style="padding:6px 0 0 26px">'
    h += '<span class="tag">' + (CAT_NAME[q.cat] || '') + '</span>'
    h += '<span class="tag">' + (TYPE_NAME[q.type] || '') + '</span>'
    if (state.tab === 'wrong') h += '<span class="tag err">错 ' + WebStore.wrongTimes(q.id) + ' 次</span>'
    h += '</div>'
    if (open) {
      h += '<div class="it-body">'
      if (q.code) h += '<div class="code">' + esc(q.code) + '</div>'
      h += '<div class="it-l"><span class="k">正确答案</span><span class="v serif" style="color:var(--ok)">'
        + q.ans.map(function (n) { return LETTERS[n] }).join('、') + '</span></div>'
      h += '<div class="it-exp">' + esc(q.exp) + '</div>'
      h += '<div class="it-rm" onclick="event.stopPropagation();removeReview('+i+')">' + (state.tab === 'wrong' ? '已掌握，移出错题本' : '取消收藏') + '</div>'
      h += '</div>'
    }
    h += '</div>'
  })
  h += '</div>'

  h += '<div class="pb"></div>'
  h += '<div class="bb">'
  h += '<div class="bb-ico"></div>'
  h += '<div class="bb-main" onclick="startPractice(\'' + (state.tab === 'wrong' ? 'wrong' : 'fav') + '\')">'
    + (state.tab === 'wrong' ? '重练错题' : '练习收藏') + '</div>'
  h += '<div class="bb-ico" style="opacity:0">·</div></div>'
  return h
}

function switchTab(t) { state.tab = t; state.openIdx = -1; render() }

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
