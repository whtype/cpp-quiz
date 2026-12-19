const {labs,file}=require('../site/labs')
const assert=require('assert'),path=require('path'),fs=require('fs'),os=require('os')
const run=require('child_process').execFileSync
assert.deepStrictEqual(labs.map(q=>q.course),require('../utils/learning').COURSES.slice(1).map(c=>c.key))
const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'cpp-quiz-lab-'))
const opts={cwd,encoding:'utf8',timeout:30000}
try{
  for(const lab of labs){
    const exe=path.join(cwd,process.platform==='win32'?'ref.exe':'ref')
    const starter=file(lab,false),solution=file(lab,true)
    assert(!starter.includes(lab.answer||lab.body))
    assert(starter.includes(lab.tests.split('\n')[0]))
    fs.writeFileSync(path.join(cwd,'lab.cpp'),solution)
    run(process.env.CXX||'g++',['-std=c++17','-Wall','-Wextra','-pedantic-errors','-pthread','lab.cpp','-o',exe],opts)
    assert.strictEqual(run(exe,[],opts).trim(),'PASS')
    console.log('PASS',lab.course,lab.title)
  }
}finally{fs.rmSync(cwd,{recursive:true,force:true})}
