// Generate a local import. Does not connect to a server or overwrite existing edits.
const fs=require('fs')
const Q=require('../data/questions')
function seed(){
  const values=Q.QUESTIONS.map(q=>"('"+q.id+"','"+JSON.stringify(q).replace(/'/g,"''")+"'::jsonb,true)")
  return "begin;\nset local standard_conforming_strings=on;\ninsert into public.cpp_quiz_bank(id,payload,published) values\n"+
    values.join(',\n')+'\non conflict(id) do nothing;\ncommit;\n'
}
if(require.main===module){
  if(!process.argv[2])throw Error('Pass an output path outside the repository.')
  require('./audit-bank')
  fs.writeFileSync(process.argv[2],seed(),{flag:'wx'})
  console.log('Ready for import:',Q.QUESTIONS.length)
}
module.exports=seed
