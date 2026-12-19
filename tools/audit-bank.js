/* Structural quality gate; this cannot prove the factual correctness of prose. */
var assert = require('assert')
var Q = require('../data/questions')
var L = require('../utils/learning')
var ids = Object.create(null), prompts = Object.create(null), levels = {}, cats = {}
Q.QUESTIONS.forEach(function(q) {
  assert.ok(!ids[q.id], 'duplicate id: '+q.id); ids[q.id]=1
  var fingerprint=q.q.replace(/\s+/g,'')+'|'+(q.code||'').replace(/\s+/g,'')
  assert.ok(!prompts[fingerprint], 'duplicate prompt+code: '+q.id+' / '+prompts[fingerprint]); prompts[fingerprint]=q.id
  assert.ok([1,2,3].indexOf(q.level)>=0, q.id+' invalid level')
  assert.ok(['single','multi','judge'].indexOf(q.type)>=0,q.id+' invalid type')
  assert.ok(q.options.length>=2 && q.options.length<=8,q.id+' invalid options')
  assert.ok(q.ans.length>0 && q.ans.every(function(n,i){return Number.isInteger(n)&&n>=0&&n<q.options.length&&q.ans.indexOf(n)===i}),q.id+' invalid answers')
  if(q.type!=='multi')assert.strictEqual(q.ans.length,1,q.id)
  assert.ok(q.exp.length>=15,q.id+' missing explanation')
  assert.ok(L.describe(q).labels.length>0,q.id+' unreachable topic')
  levels[q.level]=(levels[q.level]||0)+1; cats[q.cat]=(cats[q.cat]||0)+1
})
var authored=Q.QUESTIONS.filter(function(q){return /^(mi|si|ai)\d+$/.test(q.id)})
assert.strictEqual(authored.length,150)
authored.forEach(function(q){
  assert.strictEqual(q.source,'原创练习',q.id)
  assert.ok(q.tags.length&&q.followUp.length>=15,q.id+' missing learning metadata')
  assert.ok(q.reference.title&&/^https:\/\//.test(q.reference.url),q.id+' missing reference')
})
console.log(JSON.stringify({total:Q.QUESTIONS.length,categories:cats,levels:levels,authored:authored.length,withCode:authored.filter(function(q){return !!q.code}).length,multi:authored.filter(function(q){return q.type==='multi'}).length,duplicatePromptAndCode:0},null,2))

var covered=new Set()
L.PRACTICE_COURSES.slice(1).forEach(function(c){
  var pool=L.select(Q.QUESTIONS,{course:c.key})
  pool.forEach(function(q){covered.add(q.id)})
  console.log(c.label,pool.length,[1,2,3].map(function(n){return pool.filter(function(q){return q.level===n}).length}))
})
var missing=Q.QUESTIONS.filter(function(q){return !covered.has(q.id)})
assert.deepStrictEqual(missing.map(function(q){return q.id}),[],'missing chapter: '+missing.map(function(q){return q.id}))
var drills=Q.QUESTIONS.filter(function(q){return /^(lang|seq|obj)\d+$/.test(q.id)})
assert.strictEqual(drills.length,250)
drills.forEach(function(q){
  assert.ok(q.course && L.select([q],{course:q.course}).length===1,q.id)
  assert.strictEqual(q.source,'原创练习',q.id)
  assert.strictEqual(new Set(q.options).size,4,q.id)
})
var traces=Q.QUESTIONS.filter(function(q){return /^run\d+$/.test(q.id)})
assert.strictEqual(traces.length,60)
L.COURSES.slice(1).forEach(function(c){
  assert.strictEqual(traces.filter(function(q){return q.course===c.key}).length,5)
})
var basics=L.select(Q.QUESTIONS,{course:'basics'})
assert.strictEqual(basics.length,250)
var sets=L.BASIC_UNITS.map(function(unit){
  var pool=L.select(Q.QUESTIONS,{course:'basics',unit:unit[0]})
  assert.ok(pool.length>=10,unit[0])
  return pool.map(function(q){return q.id})
})
assert.deepStrictEqual([].concat.apply([],sets).sort(),basics.map(q=>q.id).sort())
var additions=basics.filter(q=>/^base\d+$/.test(q.id))
assert.strictEqual(additions.length,201)
additions.forEach(q=>assert.strictEqual(new Set(q.options).size,4,q.id))
var output=additions.filter(q=>q.q.includes('输出什么？'))
assert.strictEqual(output.length,121)
const cases=Q.QUESTIONS.filter(q=>/^(read|fill|pick)[a-z]+\d{3}$/.test(q.id))
assert.strictEqual(cases.length,1760)
for(const c of L.COURSES.slice(2)){
  const pool=L.select(Q.QUESTIONS,{course:c.key})
  assert(pool.length>=200,c.key)
  const units=L.units(c.key)
  assert.strictEqual(units.length,9)
  const parts=units.flatMap(([unit,title])=>{
    const section=L.select(pool,{course:c.key,unit})
    if(unit!=='general'){
      assert.strictEqual(section.length,20,title)
      assert.ok(section.every(q=>q.q.startsWith(title+' · ')))
    }
    return section.map(q=>q.id)
  })
  assert.deepStrictEqual(parts.sort(),pool.map(q=>q.id).sort())
}
const allOutput=traces.concat(output,cases.filter(q=>q.id.startsWith('read')))
assert.deepStrictEqual(L.select(Q.QUESTIONS,{course:'trace'}).map(q=>q.id),allOutput.map(q=>q.id))
assert.strictEqual(Q.QUESTIONS.length,3021)
console.log('PASS all 3021 questions reachable, 88 new units, '+allOutput.length+' output exercises')
