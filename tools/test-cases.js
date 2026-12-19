// Only the checked-in C++ examples are compiled. No imported or learner code.
const path=require('path'), fs=require('fs'),os=require('os'),assert=require('assert')
const run=require('child_process').execFileSync
const files=fs.readdirSync(path.join(__dirname,'../data/bank')).filter(f=>/^practice-\w+\.js$/.test(f))
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cpp-cases-'))
const headers='algorithm any array atomic bitset chrono cmath cstring deque exception functional future initializer_list iostream iterator list map memory mutex numeric optional queue set sstream stack stdexcept string string_view thread tuple type_traits utility variant vector'.split(' ').map(x=>'#include <'+x+'>').join('\n')
function compile(file,flag){
  const tasks=require('../data/bank/'+file)
  const fileData=fs.readFileSync(path.join(__dirname,'../data/bank',file),'utf8')
  const grids=JSON.parse(fileData.slice(fileData.indexOf(',[')+1,fileData.lastIndexOf('])')+1))
  const src=[],calls=[],checks=[]
  // Evaluate each concrete combination once, even when it is a distractor too.
  const cache=new Map()
  function test(code){
    if(cache.has(code))return cache.get(code)
    const index=cache.size,ns='case_'+index
    cache.set(code,index)
    const body=code.includes('int main(){')?code.replace('int main(){','void run(){'):'void run(){\n'+code+'\n}'
    src.push('namespace '+ns+' {\n'+body+'\n}')
    calls.push(ns+'::run(); cout<<"\\n";')
    return index
  }
  const expected=[]
  grids.forEach(([level,title,pattern,rule,rows,ops])=>{
    assert.strictEqual(rows.length,4)
    assert.strictEqual(ops.length,5)
    for(const [input,note,results] of rows){
      ops.forEach(([op],index)=>{
        const template=pattern.includes('#')?pattern:pattern+'\ncout << (#);'
        const [first,last]=template.replace('$',()=>input).replace('#',()=>op).split('^')
        const code=last?first+'\nint main(){\n  '+last.replace(/\n/g,'\n  ')+'\n}':first
        expected.push({idx:test(code),title,input,op,value:String(results[index])})
      })
    }
  })
  for(const q of tasks){
    assert.strictEqual(new Set(q.options).size,q.options.length,q.id)
    const gap=q.code.includes('【填空】')
    const inputs=gap?q.options.map(o=>test(q.code.replace('【填空】',()=>o))):[test(q.code)]
    const target=gap?q.q.match(/要输出 (-?\d+)/)[1]:q.options[q.ans[0]]
    checks.push({q,gap,inputs,target})
  }
  assert.strictEqual(tasks.length,160)
  assert.strictEqual(cache.size,160,file+' distinct combinations')
  const opts={cwd:dir,encoding:'utf8',timeout:100000,maxBuffer:1024*1024}
  const exe=path.join(dir,process.platform==='win32'?'quiz.exe':'quiz')
  fs.writeFileSync(path.join(dir,'quiz.cpp'),headers+'\nusing namespace std;\n'+src.join('\n')+'\nint main(){\n'+calls.join('\n')+'\n}')
  run(process.env.CXX||'g++',['-std=c++17',flag,'-pedantic-errors','-pthread','quiz.cpp','-o',exe],opts)
  const lines=run(exe,[],opts).trimEnd().split(/\r?\n/)
  assert.strictEqual(lines.length,cache.size)
  for(const {idx,title,input,op,value} of expected){
    if(lines[idx]!==value){
      console.error(title,input,op,'expected',value,'actual',lines[idx])
      process.exitCode=1
    }
  }
  for(const {q,gap,inputs,target} of checks){
    const out=inputs.map(i=>lines[i])
    const correct=gap?out.reduce((a,x,i)=>x===target?a.concat(i):a,[]):[q.options.indexOf(out[0])]
    if(correct.join(',')!==q.ans.join(',')){
      console.error(q.id,'expected',target,'answers',q.ans,'actual',out,'code',q.code)
      process.exitCode=1
    }
  }
  console.log(file,flag,cache.size,'cases,',checks.reduce((sum,c)=>sum+c.inputs.length,0),'answer checks')
}
try{
  for(const file of files)if(!process.argv[2]||new RegExp(process.argv[2]).test(file)){
    for(const flag of process.argv[3]?[process.argv[3]]:['-O0','-O2'])compile(file,flag)
  }
}finally{fs.rmSync(dir,{recursive:true,force:true})}
