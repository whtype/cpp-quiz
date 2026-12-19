/**
 * C++ 刷题小程序 - 题库
 * 分类：syntax(语法基础) / algo(算法与数据结构) / interview(面试真题)
 * 题型：single(单选) / multi(多选) / judge(判断)
 * 难度：1 入门 / 2 进阶 / 3 拔高
 * 说明：同时兼容小程序 require 与浏览器 <script> 直接加载
 */

const CATEGORIES = [
  { key: 'syntax', name: 'C++ 语法基础', desc: '指针引用、内存、STL、面向对象、模板与新特性', icon: '⌘' },
  { key: 'algo', name: '算法与数据结构', desc: '复杂度、排序查找、树图、动态规划', icon: '∑' },
  { key: 'interview', name: '面试核心', desc: '系统、并发、网络与工程场景练习', icon: '★' },
  { key: 'modern', name: '现代 C++', desc: 'C++11/14/17/20 · 生命周期、类型与泛型', icon: '⌗' }
]

// The browser starts with small, mutable index entries. Native clients use the complete bank.
var BASE = typeof QuizLoader !== 'undefined' ? QuizLoader.index : require('./bank/index.js')
var EXTRA = []                 // 在线加载 + 粘贴导入的题目（运行时才有）
var QUESTIONS = BASE.concat(EXTRA)
var MAP = {}

function rebuild() {
  QUESTIONS = BASE.concat(EXTRA)
  MAP = {}
  QUESTIONS.forEach(function (q) { MAP[q.id] = q })
  if (typeof CppQuizData !== 'undefined' && CppQuizData) {
    CppQuizData.QUESTIONS = QUESTIONS
  }
}

/** 设置在线导入的题库，传入空数组即恢复内置题库 */
function setExtra(list) {
  var seen = Object.create(null)
  BASE.forEach(function(q) { seen[q.id] = true })
  EXTRA = (Array.isArray(list) ? list : []).filter(function(q) {
    if (!q || !q.id || seen[q.id]) return false
    if (!Array.isArray(q.options) || !Array.isArray(q.ans) || !q.ans.length) return false
    if (!q.ans.every(function(n,i) { return Number.isInteger(n) && n >= 0 && n < q.options.length && q.ans.indexOf(n) === i })) return false
    seen[q.id] = true
    return true
  })
  rebuild()
  return QUESTIONS.length
}

function getExtra() { return EXTRA }

/**
 * 按 id 查题：先查索引，查不到再线性找一遍并顺手补进索引。
 * —— 索引（MAP）没建好时也要能用，绝不能让错题本 / 收藏 / 结果页静默变空。
 */
function findById(id) {
  if (!id) return null
  var q = MAP[id]
  if (q) return q
  for (var i = 0; i < QUESTIONS.length; i++) {
    if (QUESTIONS[i].id === id) {
      MAP[id] = QUESTIONS[i]
      return QUESTIONS[i]
    }
  }
  return null
}

function getById(id) { return findById(id) }

function getByIds(ids) {
  var out = []
  ;(ids || []).forEach(function (id) {
    var q = findById(id)
    if (q) out.push(q)
  })
  return out
}

function filterByCat(cat) {
  if (!cat) return QUESTIONS.slice()
  return QUESTIONS.filter(function (q) { return q.cat === cat })
}

function countByCat(cat) { return filterByCat(cat).length }

var CppQuizData = {
  CATEGORIES: CATEGORIES,
  QUESTIONS: QUESTIONS,
  getById: getById,
  getByIds: getByIds,
  filterByCat: filterByCat,
  countByCat: countByCat,
  setExtra: setExtra,
  getExtra: getExtra
}

// 模块加载时先建一次索引。
// 之前只在 setExtra() 里 rebuild，而没有在线题库缓存时永远不会走到那里，
// 导致 MAP 一直是空对象 —— 错题本、收藏、结果页的逐题解析全部查不到题（v2.5 修）。
rebuild()

// 兼容：小程序 require + 浏览器 <script> 直接加载
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CppQuizData
}
