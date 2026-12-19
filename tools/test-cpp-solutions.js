// Compile only the bundled, reviewed reference programs. Never run user drafts.
var assert = require('assert')
var fs = require('fs'), os = require('os'), path = require('path')
var execFileSync = require('child_process').execFileSync
var compiler = process.env.CXX || 'g++'
var cards = require('../data/interview-cards').filter(function(c){return c.kind === '手写'})
var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cpp-quiz-'))
var opts = {cwd:dir, encoding:'utf8', timeout:30000}
try {
  cards.forEach(function(c){
    var exe = path.join(dir, 'solution-' + c.id + (process.platform === 'win32' ? '.exe' : ''))
    fs.writeFileSync(path.join(dir, 'solution.cpp'), c.solution)
    execFileSync(compiler, ['-std=c++17','-pthread','-Wall','-Wextra','-pedantic-errors','solution.cpp','-o',exe], opts)
    if (c.id === 'oral14') {
      var file = path.join(dir,'input.bin')
      assert.strictEqual(execFileSync(exe,[file],opts).trim(), '-1')
      ;[[],[0],[255,1],[65,66]].forEach(function(bytes){
        fs.writeFileSync(file, Buffer.from(bytes))
        assert.strictEqual(execFileSync(exe,[file],opts).trim(), bytes.length ? String(bytes[0]) : '-1')
      })
    } else {
      execFileSync(exe,[],opts)
    }
    console.log('PASS C++17', c.id, c.title)
  })
} finally {
  fs.rmSync(dir, {recursive:true, force:true, maxRetries:3})
}
