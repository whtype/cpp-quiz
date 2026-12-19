/**
 * 本地存储：答题进度、错题本、收藏夹、答题记录
 * 全部使用 wx.setStorageSync，保证关闭小程序后数据仍在
 */

var STATS_KEY = 'cpp_quiz_stats_v1'
var SESSION_KEY = 'cpp_quiz_session_v1'
var REMOTE_KEY = 'cpp_quiz_remote_v1'
var PROGRESS_KEY = 'cpp_quiz_progress_v1'
var PREF_KEY = 'cpp_quiz_pref_v1'

function defaultStats() {
  return {
    answered: 0,      // 累计作答次数
    correct: 0,       // 累计答对次数
    records: {},      // { qid: { t: 作答次数, c: 答对次数, last: 0错/1对 } }
    wrong: [],        // 错题本 id 列表（当前未攻克）
    wrongCount: {},   // { qid: 累计错误次数 }
    fav: [],          // 收藏 id 列表
    history: []       // 最近 20 次练习记录
  }
}

function getStats() {
  try {
    var s = wx.getStorageSync(STATS_KEY)
    if (!s || typeof s !== 'object') return defaultStats()
    var d = defaultStats()
    return {
      answered: s.answered || 0,
      correct: s.correct || 0,
      records: s.records || {},
      wrong: s.wrong || [],
      wrongCount: s.wrongCount || {},
      fav: s.fav || [],
      history: s.history || []
    }
  } catch (e) {
    return defaultStats()
  }
}

function saveStats(s) {
  try {
    wx.setStorageSync(STATS_KEY, s)
  } catch (e) {
    // 忽略存储失败
  }
}

/** 记录一次作答 */
function record(qid, right, picked) {
  var s = getStats()
  s.answered += 1
  if (right) s.correct += 1

  var r = s.records[qid] || { t: 0, c: 0, last: 0 }
  r.t += 1
  if (right) r.c += 1
  r.last = right ? 1 : 0
  if (!right && Array.isArray(picked)) r.wrongPick = picked.slice()
  else delete r.wrongPick
  s.records[qid] = r

  if (right) {
    // 答对即从错题本移除
    var i = s.wrong.indexOf(qid)
    if (i >= 0) s.wrong.splice(i, 1)
  } else {
    if (s.wrong.indexOf(qid) < 0) s.wrong.push(qid)
    s.wrongCount[qid] = (s.wrongCount[qid] || 0) + 1
  }

  saveStats(s)
  return s
}

function getRecord(qid) {
  var s = getStats()
  return s.records[qid] || null
}

/** 收藏 / 取消收藏，返回收藏后的状态 */
function toggleFav(qid) {
  var s = getStats()
  var i = s.fav.indexOf(qid)
  if (i >= 0) {
    s.fav.splice(i, 1)
    saveStats(s)
    return false
  }
  s.fav.push(qid)
  saveStats(s)
  return true
}

function isFav(qid) {
  return getStats().fav.indexOf(qid) >= 0
}

function getFavIds() { return getStats().fav.slice() }
function getWrongIds() { return getStats().wrong.slice() }

/**
 * 清掉已经不在题库里的 id。
 * 在线题库换了源、或者导入的题被清空后，旧 id 会指向不存在的题，
 * 留着会让「错题本里有 12 条，点进去却一道都没有」。返回被清掉的条数。
 */
function prune(kind, validIds) {
  var s = getStats()
  var set = {}
  ;(validIds || []).forEach(function (id) { set[id] = 1 })
  var key = kind === 'fav' ? 'fav' : 'wrong'
  var before = s[key].length
  s[key] = s[key].filter(function (id) { return set[id] })
  var removed = before - s[key].length
  if (removed > 0) saveStats(s)
  return removed
}

function removeWrong(qid) {
  var s = getStats()
  var i = s.wrong.indexOf(qid)
  if (i >= 0) s.wrong.splice(i, 1)
  saveStats(s)
  return s.wrong
}

function clearWrong() {
  var s = getStats()
  s.wrong = []
  saveStats(s)
}

function clearFav() {
  var s = getStats()
  s.fav = []
  saveStats(s)
}

/** 某题累计错误次数 */
function wrongTimes(qid) {
  return getStats().wrongCount[qid] || 0
}

/** 已掌握：答对过且当前不在错题本 */
function masteredCount() {
  var s = getStats()
  var n = 0
  Object.keys(s.records).forEach(function (k) {
    if (s.records[k].c > 0 && s.wrong.indexOf(k) < 0) n += 1
  })
  return n
}

/** 正确率（整数百分比），未作答返回 0 */
function accuracy() {
  var s = getStats()
  if (!s.answered) return 0
  return Math.round((s.correct / s.answered) * 100)
}

/** 分类维度的统计 */
function catStat(cat, questions) {
  var s = getStats()
  var total = 0, done = 0, right = 0
  questions.forEach(function (q) {
    if (q.cat !== cat) return
    total += 1
    var r = s.records[q.id]
    if (r && r.t > 0) {
      done += 1
      if (r.c > 0) right += 1
    }
  })
  return {
    total: total,
    done: done,
    right: right,
    percent: total ? Math.round((done / total) * 100) : 0
  }
}

// v3.7 changed the position of the correct choice on selected single-answer cards.
// Restore the chosen slot in both web snapshots and mini-program result items.
// Legacy aggregate stats lack the original selections and stay historical.
var oldBSlots=(function(){
  var map={}
  'i141 i150 i154 i161 i162 i176 i178 i188 i85 i99 si002'.split(' ').forEach(function(id){map[id]=0})
  'i01 i105 i111 i113 i136 i149 i155 i159 i160 i167 i170 i172 i187 i194 i195 i196 i198 i53 i55 i80 i83 i87 i90 i96 si006 si022 si026 si034'.split(' ').forEach(function(id){map[id]=2})
  'i107 i110 i115 i130 i132 i133 i134 i138 i140 i142 i157 i165 i179 i181 i183 i190 i191 i193 i199 i31 i36 i47 i65 i93 si014 si046'.split(' ').forEach(function(id){map[id]=3})
  return map
})()
function restoreSlots(snapshot){
  if(!snapshot||snapshot.choiceVersion)return snapshot
  function restore(id,a){
    if(!a||!Array.isArray(a.picked)||a.picked.length!==1)return
    var target=oldBSlots[id],pick=a.picked[0]
    if(typeof target==='number')a.picked=[pick===1?target:pick===target?1:pick]
    // i174 was mis-keyed in v3.6. The original merge description was in A.
    if(id==='i174'&&a.answered)a.right=pick===0
  }
  Object.keys(snapshot.answers||{}).forEach(function(id){restore(id,snapshot.answers[id])})
  if(Array.isArray(snapshot.items)){
    snapshot.items.forEach(function(item){restore(item.id,item)})
    snapshot.correct=snapshot.items.filter(function(item){return item.right}).length
  }
  snapshot.choiceVersion=1
  return snapshot
}

/** 保存一次练习结果，供结果页读取 */
function setSession(session) {
  try {
    wx.setStorageSync(SESSION_KEY, Object.assign({},session,{choiceVersion:1}))
  } catch (e) {}
}

function getSession() {
  try {
    return restoreSlots(wx.getStorageSync(SESSION_KEY)) || null
  } catch (e) {
    return null
  }
}

/** 追加一条历史记录 */
function addHistory(item) {
  var s = getStats()
  s.history.unshift(item)
  if (s.history.length > 20) s.history = s.history.slice(0, 20)
  saveStats(s)
}

/** 在线导入的题库 */
function saveRemote(list) {
  try {
    wx.setStorageSync(REMOTE_KEY, list)
  } catch (e) {
    // 题目过多可能超出单 key 容量，此时放弃缓存但本次会话仍可用
  }
}

function getRemote() {
  try {
    return wx.getStorageSync(REMOTE_KEY) || []
  } catch (e) {
    return []
  }
}

/** 与已有的在线题库按 id 去重合并，返回 { total, added } */
function mergeRemote(list) {
  var cur = getRemote()
  var map = {}
  var added = 0
  cur.forEach(function (q) { if (q && q.id) map[q.id] = q })
  ;(list || []).forEach(function (q) {
    if (!q || !q.id || map[q.id]) return
    map[q.id] = q
    added += 1
  })
  var out = Object.keys(map).map(function (k) { return map[k] })
  saveRemote(out)
  return { total: out.length, added: added }
}

function clearRemote() {
  try {
    wx.removeStorageSync(REMOTE_KEY)
  } catch (e) {}
}

/** 清空所有学习数据 */
function resetAll() {
  try {
    wx.removeStorageSync(STATS_KEY)
    wx.removeStorageSync(SESSION_KEY)
    wx.removeStorageSync(PROGRESS_KEY)
  } catch (e) {}
}

/* ---------------- 未完成的练习进度 ----------------
   退出小程序 / 返回首页后再进来，要能接着上次那题继续，
   而不是从第 1 题重来。存的是一份轻量快照：题号 + 题目 id 列表 + 已答状态。 */

function saveProgress(p) {
  try {
    wx.setStorageSync(PROGRESS_KEY, Object.assign({},p,{choiceVersion:1}))
  } catch (e) {}
}

function getProgress() {
  try {
    var p = wx.getStorageSync(PROGRESS_KEY)
    if (!p || !p.list || !p.list.length) return null
    return restoreSlots(p)
  } catch (e) {
    return null
  }
}

function clearProgress() {
  try {
    wx.removeStorageSync(PROGRESS_KEY)
  } catch (e) {}
}

/** 进度能不能接着做：至少答过一题、且还没到最后一题 */
function resumable(p) {
  if (!p || !p.list || !p.list.length) return false
  var idx = p.idx || 0
  return idx > 0 && idx < p.list.length - 1
}

/* ---------------- 轻量偏好（上次选的题数等） ---------------- */

function getPref(key, def) {
  try {
    var p = wx.getStorageSync(PREF_KEY) || {}
    return p[key] === undefined ? def : p[key]
  } catch (e) {
    return def
  }
}

function setPref(key, val) {
  try {
    var p = wx.getStorageSync(PREF_KEY) || {}
    p[key] = val
    wx.setStorageSync(PREF_KEY, p)
  } catch (e) {}
}

module.exports = {
  getStats: getStats,
  record: record,
  getRecord: getRecord,
  toggleFav: toggleFav,
  isFav: isFav,
  getFavIds: getFavIds,
  getWrongIds: getWrongIds,
  prune: prune,
  removeWrong: removeWrong,
  clearWrong: clearWrong,
  clearFav: clearFav,
  wrongTimes: wrongTimes,
  masteredCount: masteredCount,
  accuracy: accuracy,
  catStat: catStat,
  setSession: setSession,
  getSession: getSession,
  addHistory: addHistory,
  saveRemote: saveRemote,
  getRemote: getRemote,
  mergeRemote: mergeRemote,
  clearRemote: clearRemote,
  resetAll: resetAll,
  saveProgress: saveProgress,
  getProgress: getProgress,
  clearProgress: clearProgress,
  resumable: resumable,
  getPref: getPref,
  setPref: setPref
}
