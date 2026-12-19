// Compile only our own fixed cases, never imported questions or learner input.
const fs=require('fs'), os=require('os'), path=require('path'), assert=require('assert')
const run=require('child_process').execFileSync
const basics=require('../data/questions').QUESTIONS.filter(q=>/^base\d+$/.test(q.id) && q.q.endsWith('输出什么？（C++17，已包含所需头文件）'))
assert.strictEqual(basics.length,121)
const questions=require('../data/bank/trace').concat(basics)
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cpp-trace-'))
const opts={cwd:dir,encoding:'utf8',timeout:60000}
const headers='algorithm any array atomic functional future iomanip initializer_list iostream limits map memory mutex numeric optional set sstream string string_view thread type_traits utility variant vector'.split(' ').map(h=>'#include <'+h+'>').join('\n')
const source=headers+'\n'+questions.map(q=>'void '+q.id+'(){\n'+q.code+'\n}\n').join('')+String.raw`
void f(int);
void f(int x=0);
void f(int x){if(x!=0) std::abort();}
struct A{void test()const{static_assert(std::is_same_v<decltype(this),const A*>);}};
void check(void (*exercise)()){
 std::ios saved(nullptr);
 saved.copyfmt(std::cout);
 exercise();
 std::cout.copyfmt(saved);
 std::cout << "\n";
}
int main(){
 f(); A{}.test();
 int a[]={2,1,4,3};
 if(std::lower_bound(a,a+4,3)!=a+2)return 1;
`+questions.map(q=>'check('+q.id+');').join('\n')+'\n}'
try {
  fs.writeFileSync(path.join(dir,'test.cpp'),source)
  const exe=path.join(dir,process.platform==='win32'?'test.exe':'test')
  for(const flag of ['-O0','-O2']){
    run(process.env.CXX||'g++',['-std=c++17',flag,'-pedantic-errors','-pthread','test.cpp','-o',exe],opts)
    const lines=run(exe,[],opts).trimEnd().split(/\r?\n/)
    assert.strictEqual(lines.length,questions.length)
    questions.forEach((q,i)=>assert.strictEqual(lines[i],q.options[q.ans[0]],q.id))
    console.log('PASS C++17',flag,questions.length,'outputs and s14/s124/s161')
  }
} finally {fs.rmSync(dir,{recursive:true,force:true})}
